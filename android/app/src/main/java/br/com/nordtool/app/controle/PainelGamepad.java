package br.com.nordtool.app.controle;

import android.annotation.SuppressLint;
import android.content.Context;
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
 */
public final class PainelGamepad extends View {

    interface Mudou {
        void mudou();
    }

    private static final int ANALOGICO = 100, CIMA = 101, BAIXO = 102, ESQUERDA = 103, DIREITA = 104, LT = 105, RT = 106;

    /** x, y: centro em fração da largura e da altura; l, a: tamanho em fração da altura. */
    private static final class Peca {
        final int codigo, lado;
        final String rotulo;
        final float x, y, l, a;
        final boolean redondo;
        final RectF area = new RectF();
        boolean ativa;
        float dx, dy;

        Peca(int codigo, int lado, String rotulo, float x, float y, float l, float a, boolean redondo) {
            this.codigo = codigo;
            this.lado = lado;
            this.rotulo = rotulo;
            this.x = x;
            this.y = y;
            this.l = l;
            this.a = a;
            this.redondo = redondo;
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
            borda = new Paint(Paint.ANTI_ALIAS_FLAG), texto = new Paint(Paint.ANTI_ALIAS_FLAG);

    public PainelGamepad(Context contexto, Gamepad gamepad, Mudou mudou) {
        super(contexto);
        this.gamepad = gamepad;
        this.mudou = mudou;
        setBackgroundColor(Color.rgb(15, 23, 42));
        fundo.setColor(Color.rgb(30, 41, 59));
        ativo.setColor(Color.rgb(34, 211, 238));
        borda.setColor(Color.rgb(71, 85, 105));
        borda.setStyle(Paint.Style.STROKE);
        borda.setStrokeWidth(3);
        texto.setColor(Color.WHITE);
        texto.setTextAlign(Paint.Align.CENTER);
        texto.setFakeBoldText(true);
    }

    @Override
    protected void onSizeChanged(int w, int h, int antigoW, int antigoH) {
        for (Peca p : pecas) {
            float cx = p.x * w, cy = p.y * h, mw = p.l * h / 2, mh = p.a * h / 2;
            p.area.set(cx - mw, cy - mh, cx + mw, cy + mh);
        }
        texto.setTextSize(h * 0.045f);
    }

    @Override
    protected void onDraw(Canvas tela) {
        for (Peca p : pecas) {
            float r = Math.min(p.area.width(), p.area.height()) / 2;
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
        int acao = e.getActionMasked();
        int solto = acao == MotionEvent.ACTION_UP || acao == MotionEvent.ACTION_POINTER_UP ? e.getPointerId(e.getActionIndex()) : -1;
        if (acao == MotionEvent.ACTION_CANCEL) presos.clear();
        if (solto >= 0) presos.delete(solto);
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
                case LT: gamepad.gatilho(Gamepad.EIXO_LT, p.ativa); break;
                case RT: gamepad.gatilho(Gamepad.EIXO_RT, p.ativa); break;
                default: if (p.ativa) gamepad.botao(p.codigo, true);
            }
        }
        gamepad.direcional(cima, baixo, esquerda, direita);
        if (vibrar) performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
        invalidate();
        mudou.mudou();
    }
}
