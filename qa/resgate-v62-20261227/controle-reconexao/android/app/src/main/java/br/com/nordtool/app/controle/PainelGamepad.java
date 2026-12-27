package br.com.nordtool.app.controle;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.util.SparseIntArray;
import android.view.HapticFeedbackConstants;
import android.view.MotionEvent;
import android.view.View;

/**
 * Layout de gamepad na tela deitada: analógicos, direcional, A B X Y, LB/RB, gatilhos LT/RT, Select, Start, guia,
 * L3 e R3. Vários dedos ao mesmo tempo: um analógico fica com o dedo que começou nele; os botões seguem os dedos.
 * No modo de edição nada vai para o PC: arrastar muda o lugar, pinçar muda o tamanho; a pessoa também troca a cor
 * e a transparência. O layout fica salvo no celular.
 */
public final class PainelGamepad extends View {

    interface Mudou {
        void mudou();
    }

    private static final int ANALOGICO = 100, CIMA = 101, BAIXO = 102, ESQUERDA = 103, DIREITA = 104, LT = 105, RT = 106;

    /** Cores que a pessoa escolhe; 0 = a cor padrão do controle. */
    static final int[] CORES = {0, Color.rgb(8, 145, 178), Color.rgb(124, 58, 237), Color.rgb(22, 163, 74),
            Color.rgb(220, 38, 38), Color.rgb(234, 88, 12), Color.rgb(219, 39, 119), Color.rgb(234, 179, 8), Color.rgb(226, 232, 240)};
    static final String[] NOMES_CORES = {"Padrão", "Azul", "Roxo", "Verde", "Vermelho", "Laranja", "Rosa", "Amarelo", "Branco"};
    private static final int COR_PADRAO = Color.rgb(30, 41, 59);
    private static final float MENOR = 0.07f, MAIOR = 0.7f;

    /** x, y: centro em fração da largura e da altura; l, a: tamanho em fração da altura. */
    private static final class Peca {
        final int codigo, lado;
        final String rotulo;
        final float x0, y0, l0, a0;
        float x, y, l, a;
        int cor;
        final boolean redondo;
        final RectF area = new RectF();
        boolean ativa;
        float dx, dy;

        Peca(int codigo, int lado, String rotulo, float x, float y, float l, float a, boolean redondo) {
            this.codigo = codigo;
            this.lado = lado;
            this.rotulo = rotulo;
            x0 = x;
            y0 = y;
            l0 = l;
            a0 = a;
            this.redondo = redondo;
            padrao();
        }

        void padrao() {
            x = x0;
            y = y0;
            l = l0;
            a = a0;
            cor = 0;
        }

        String chave() {
            return "p" + codigo + "_" + lado;
        }

        String nome() {
            return codigo == ANALOGICO ? (lado == 0 ? "Analógico esquerdo" : "Analógico direito") : rotulo;
        }
    }

    private final Peca[] pecas = {
            new Peca(LT, 0, "LT", 0.11f, 0.20f, 0.42f, 0.13f, false), new Peca(Gamepad.LB, 0, "LB", 0.11f, 0.35f, 0.42f, 0.11f, false),
            new Peca(RT, 0, "RT", 0.89f, 0.20f, 0.42f, 0.13f, false), new Peca(Gamepad.RB, 0, "RB", 0.89f, 0.35f, 0.42f, 0.11f, false),
            new Peca(ANALOGICO, 0, "", 0.15f, 0.66f, 0.40f, 0.40f, true), new Peca(ANALOGICO, 1, "", 0.63f, 0.80f, 0.32f, 0.32f, true),
            new Peca(CIMA, 0, "▲", 0.38f, 0.66f, 0.13f, 0.13f, true), new Peca(BAIXO, 0, "▼", 0.38f, 0.90f, 0.13f, 0.13f, true),
            new Peca(ESQUERDA, 0, "◀", 0.32f, 0.78f, 0.13f, 0.13f, true), new Peca(DIREITA, 0, "▶", 0.44f, 0.78f, 0.13f, 0.13f, true),
            new Peca(Gamepad.Y, 0, "Y", 0.85f, 0.50f, 0.15f, 0.15f, true), new Peca(Gamepad.A, 0, "A", 0.85f, 0.80f, 0.15f, 0.15f, true),
            new Peca(Gamepad.X, 0, "X", 0.77f, 0.65f, 0.15f, 0.15f, true), new Peca(Gamepad.B, 0, "B", 0.93f, 0.65f, 0.15f, 0.15f, true),
            new Peca(Gamepad.SELECT, 0, "Select", 0.41f, 0.40f, 0.16f, 0.09f, false), new Peca(Gamepad.GUIA, 0, "⌂", 0.50f, 0.40f, 0.11f, 0.11f, true),
            new Peca(Gamepad.START, 0, "Start", 0.59f, 0.40f, 0.16f, 0.09f, false),
            new Peca(Gamepad.L3, 0, "L3", 0.05f, 0.94f, 0.11f, 0.09f, false), new Peca(Gamepad.R3, 0, "R3", 0.95f, 0.94f, 0.11f, 0.09f, false),
    };

    private final Gamepad gamepad;
    private final Mudou mudou;
    /** Dedo (id do ponteiro) → índice do analógico que ele segura. */
    private final SparseIntArray presos = new SparseIntArray();
    private final Paint fundo = new Paint(Paint.ANTI_ALIAS_FLAG), ativo = new Paint(Paint.ANTI_ALIAS_FLAG),
            borda = new Paint(Paint.ANTI_ALIAS_FLAG), texto = new Paint(Paint.ANTI_ALIAS_FLAG), marca = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final SharedPreferences salvo;
    private Runnable aoEscolher;
    private boolean editando, pincando;
    private int escolhida = -1, opacidade;
    private float pegaX, pegaY, distancia, tamL, tamA;

    public PainelGamepad(Context contexto, Gamepad gamepad, Mudou mudou) {
        super(contexto);
        this.gamepad = gamepad;
        this.mudou = mudou;
        salvo = contexto.getSharedPreferences("controle_layout", Context.MODE_PRIVATE);
        setBackgroundColor(Color.rgb(15, 23, 42));
        ativo.setColor(Color.rgb(34, 211, 238));
        borda.setStyle(Paint.Style.STROKE);
        borda.setStrokeWidth(3);
        marca.set(borda);
        marca.setColor(Color.rgb(250, 204, 21));
        marca.setStrokeWidth(6);
        texto.setTextAlign(Paint.Align.CENTER);
        texto.setFakeBoldText(true);
        carregar();
    }

    /** Chamado quando a pessoa escolhe (ou deixa de escolher) um botão no modo de edição. */
    void aoEscolher(Runnable acao) {
        aoEscolher = acao;
    }

    /** Liga ou desliga a edição; ao ligar, solta tudo no PC para nada ficar apertado. */
    void editar(boolean sim) {
        editando = sim;
        escolhida = -1;
        soltarTudo();
        if (aoEscolher != null) aoEscolher.run();
    }

    /** Reconexão, perda de foco ou edição: remove dedos presos e recentraliza os dois analógicos. */
    void soltarTudo() {
        presos.clear();
        for (Peca p : pecas) {
            p.ativa = false;
            p.dx = p.dy = 0;
        }
        aplicar(new boolean[pecas.length]);
    }

    boolean editando() {
        return editando;
    }

    /** Nome do botão escolhido, ou null. */
    String escolhida() {
        return escolhida >= 0 ? pecas[escolhida].nome() : null;
    }

    void salvar() {
        SharedPreferences.Editor e = salvo.edit().clear().putInt("opacidade", opacidade);
        for (Peca p : pecas) e.putString(p.chave(), p.x + "," + p.y + "," + p.l + "," + p.a + "," + p.cor);
        e.apply();
    }

    /** Volta ao que está salvo (desfaz a edição em andamento). */
    void carregar() {
        opacidade = Math.max(64, Math.min(255, salvo.getInt("opacidade", 255)));
        for (Peca p : pecas) {
            p.padrao();
            String[] v = salvo.getString(p.chave(), "").split(",");
            if (v.length != 5) continue;
            try {
                p.x = limitar(Float.parseFloat(v[0]), 0, 1);
                p.y = limitar(Float.parseFloat(v[1]), 0, 1);
                p.l = limitar(Float.parseFloat(v[2]), MENOR, MAIOR);
                p.a = limitar(Float.parseFloat(v[3]), MENOR, MAIOR);
                p.cor = Integer.parseInt(v[4]);
            } catch (NumberFormatException erro) {
                p.padrao();
            }
        }
        medir();
    }

    /** Layout original (só fica salvo ao tocar em Salvar). */
    void restaurar() {
        for (Peca p : pecas) p.padrao();
        opacidade = 255;
        medir();
    }

    /** Muda o tamanho do botão escolhido; sem escolha, de todos. */
    void redimensionar(float fator) {
        for (Peca p : alvos()) {
            p.l = limitar(p.l * fator, MENOR, MAIOR);
            p.a = limitar(p.a * fator, MENOR, MAIOR);
        }
        medir();
    }

    /** Pinta o botão escolhido; sem escolha, todos. */
    void pintar(int cor) {
        for (Peca p : alvos()) p.cor = cor;
        invalidate();
    }

    /** 100% → 75% → 50% → 100%; devolve o valor novo em %. */
    int trocarOpacidade() {
        opacidade = opacidade > 200 ? 191 : opacidade > 150 ? 128 : 255;
        invalidate();
        return Math.round(opacidade * 100f / 255);
    }

    private Peca[] alvos() {
        return escolhida >= 0 ? new Peca[]{pecas[escolhida]} : pecas;
    }

    private static float limitar(float v, float min, float max) {
        return Float.isNaN(v) ? min : Math.max(min, Math.min(max, v));
    }

    @Override
    protected void onSizeChanged(int w, int h, int antigoW, int antigoH) {
        medir();
        texto.setTextSize(h * 0.045f);
    }

    private void medir() {
        int w = getWidth(), h = getHeight();
        for (Peca p : pecas) {
            float cx = p.x * w, cy = p.y * h, mw = p.l * h / 2, mh = p.a * h / 2;
            p.area.set(cx - mw, cy - mh, cx + mw, cy + mh);
        }
        invalidate();
    }

    @Override
    protected void onDraw(Canvas tela) {
        for (int k = 0; k < pecas.length; k++) {
            Peca p = pecas[k];
            float r = Math.min(p.area.width(), p.area.height()) / 2;
            int base = p.cor != 0 ? p.cor : COR_PADRAO;
            fundo.setColor(base);
            borda.setColor(Color.rgb(71, 85, 105));
            boolean claro = Color.red(base) * 0.299 + Color.green(base) * 0.587 + Color.blue(base) * 0.114 > 160;
            texto.setColor(claro && !p.ativa ? Color.rgb(15, 23, 42) : Color.WHITE);
            for (Paint t : new Paint[]{fundo, borda, texto, ativo}) t.setAlpha(opacidade);
            if (k == escolhida) {
                if (p.redondo) tela.drawCircle(p.area.centerX(), p.area.centerY(), r + 8, marca);
                else tela.drawRoundRect(p.area.left - 8, p.area.top - 8, p.area.right + 8, p.area.bottom + 8, r, r, marca);
            }
            if (p.codigo == ANALOGICO) {
                tela.drawCircle(p.area.centerX(), p.area.centerY(), r, fundo);
                tela.drawCircle(p.area.centerX(), p.area.centerY(), r, borda);
                tela.drawCircle(p.area.centerX() + p.dx * r, p.area.centerY() + p.dy * r, r * 0.45f, p.ativa ? ativo : borda);
                continue;
            }
            Paint cor = p.ativa ? ativo : fundo;
            if (p.redondo) {
                tela.drawCircle(p.area.centerX(), p.area.centerY(), r, cor);
                tela.drawCircle(p.area.centerX(), p.area.centerY(), r, borda);
            } else {
                tela.drawRoundRect(p.area, r, r, cor);
                tela.drawRoundRect(p.area, r, r, borda);
            }
            tela.drawText(p.rotulo, p.area.centerX(), p.area.centerY() - (texto.descent() + texto.ascent()) / 2, texto);
        }
    }

    @SuppressLint("ClickableViewAccessibility")
    @Override
    public boolean onTouchEvent(MotionEvent e) {
        if (editando) {
            editarToque(e);
            return true;
        }
        int acao = e.getActionMasked();
        int solto = acao == MotionEvent.ACTION_UP || acao == MotionEvent.ACTION_POINTER_UP ? e.getPointerId(e.getActionIndex()) : -1;
        if (acao == MotionEvent.ACTION_CANCEL) presos.clear();
        if (solto >= 0) presos.delete(solto);
        // v4: entrega cada toque na hora, sem esperar o próximo quadro da tela (até 16 ms a menos por movimento).
        if (acao == MotionEvent.ACTION_DOWN) requestUnbufferedDispatch(e);
        if (acao == MotionEvent.ACTION_DOWN || acao == MotionEvent.ACTION_POINTER_DOWN) {
            int i = e.getActionIndex();
            int analogico = analogicoEm(e.getX(i), e.getY(i));
            if (analogico >= 0) presos.put(e.getPointerId(i), analogico);
        }
        boolean[] antes = new boolean[pecas.length];
        for (int k = 0; k < pecas.length; k++) {
            antes[k] = pecas[k].ativa;
            pecas[k].ativa = false;
            if (pecas[k].codigo == ANALOGICO) pecas[k].dx = pecas[k].dy = 0;
        }
        for (int i = 0; acao != MotionEvent.ACTION_CANCEL && i < e.getPointerCount(); i++) {
            int id = e.getPointerId(i);
            if (id == solto) continue;
            float x = e.getX(i), y = e.getY(i);
            int preso = presos.get(id, -1);
            if (preso >= 0) {
                Peca p = pecas[preso];
                float r = p.area.width() / 2, dx = (x - p.area.centerX()) / r, dy = (y - p.area.centerY()) / r;
                float d = (float) Math.hypot(dx, dy);
                if (d > 1) { dx /= d; dy /= d; }
                p.dx = dx;
                p.dy = dy;
                p.ativa = true;
                continue;
            }
            for (Peca p : pecas) if (p.codigo != ANALOGICO && p.area.contains(x, y)) p.ativa = true;
        }
        aplicar(antes);
        return true;
    }

    /** Um dedo arrasta o botão escolhido; dois dedos pinçam para mudar o tamanho. */
    private void editarToque(MotionEvent e) {
        float x = e.getX(), y = e.getY();
        Peca p = escolhida >= 0 ? pecas[escolhida] : null;
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                pincando = false;
                escolhida = -1;
                for (int k = pecas.length - 1; k >= 0 && escolhida < 0; k--) if (pecas[k].area.contains(x, y)) escolhida = k;
                if (escolhida >= 0) {
                    pegaX = x - pecas[escolhida].area.centerX();
                    pegaY = y - pecas[escolhida].area.centerY();
                }
                if (aoEscolher != null) aoEscolher.run();
                break;
            case MotionEvent.ACTION_POINTER_DOWN:
                if (p != null && e.getPointerCount() == 2) {
                    pincando = true;
                    distancia = distancia(e);
                    tamL = p.l;
                    tamA = p.a;
                }
                break;
            case MotionEvent.ACTION_MOVE:
                if (p == null) break;
                if (pincando && e.getPointerCount() >= 2 && distancia > 0) {
                    float f = distancia(e) / distancia;
                    p.l = limitar(tamL * f, MENOR, MAIOR);
                    p.a = limitar(tamA * f, MENOR, MAIOR);
                } else if (!pincando && getWidth() > 0 && getHeight() > 0) {
                    p.x = limitar((x - pegaX) / getWidth(), 0, 1);
                    p.y = limitar((y - pegaY) / getHeight(), 0, 1);
                }
                medir();
                break;
            default:
                break;
        }
        invalidate();
    }

    private static float distancia(MotionEvent e) {
        return (float) Math.hypot(e.getX(0) - e.getX(1), e.getY(0) - e.getY(1));
    }

    private int analogicoEm(float x, float y) {
        for (int k = 0; k < pecas.length; k++) {
            Peca p = pecas[k];
            if (p.codigo == ANALOGICO && Math.hypot(x - p.area.centerX(), y - p.area.centerY()) <= p.area.width() * 0.55f) return k;
        }
        return -1;
    }

    private void aplicar(boolean[] antes) {
        gamepad.limparBotoes();
        boolean cima = false, baixo = false, esquerda = false, direita = false, vibrar = false;
        for (int k = 0; k < pecas.length; k++) {
            Peca p = pecas[k];
            if (p.ativa && !antes[k] && p.codigo != ANALOGICO) vibrar = true;
            switch (p.codigo) {
                case ANALOGICO: gamepad.analogico(p.lado, p.dx, p.dy); break;
                case CIMA: cima |= p.ativa; break;
                case BAIXO: baixo |= p.ativa; break;
                case ESQUERDA: esquerda |= p.ativa; break;
                case DIREITA: direita |= p.ativa; break;
                case LT: if (p.ativa) gamepad.botao(Gamepad.LT, true); break;
                case RT: if (p.ativa) gamepad.botao(Gamepad.RT, true); break;
                default: if (p.ativa) gamepad.botao(p.codigo, true);
            }
        }
        gamepad.direcional(cima, baixo, esquerda, direita);
        if (vibrar) performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
        invalidate();
        mudou.mudou();
    }
}
