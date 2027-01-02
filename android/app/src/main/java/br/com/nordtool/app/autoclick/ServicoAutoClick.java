package br.com.nordtool.app.autoclick;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.SystemClock;
import android.os.Looper;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.widget.TextView;

import org.json.JSONException;

import java.util.Random;

/**
 * Auto click (SPEC-40 E114, decisão D4): serviço de acessibilidade que só despacha gestos. Não lê o conteúdo da tela
 * (canRetrieveWindowContent falso), não usa internet e só existe depois que a pessoa o liga à mão nos Ajustes.
 * Enquanto roda, o botão Parar fica sempre na tela; se ele não puder aparecer, o roteiro não começa.
 */
public final class ServicoAutoClick extends AccessibilityService {
    private static volatile ServicoAutoClick ativo;

    private final Handler fila = new Handler(Looper.getMainLooper());
    private final Random sorte = new Random();
    private Roteiro roteiro;
    private int passo, volta, rodada;
    private volatile boolean rodando;
    private TextView botaoParar;
    private Marcacao marcacao;
    /** O que a última marcação guardou, até a página ler (null: nada novo; "": cancelada). */
    private static volatile String marcados;
    /** Parte 4: o roteiro com imagem espera a permissão de ver a tela. */
    private static volatile Roteiro pendente;
    private static volatile String aviso;
    private HandlerThread busca;
    private Handler filaBusca;

    public static boolean ligado() {
        return ativo != null;
    }

    public static boolean rodando() {
        ServicoAutoClick s = ativo;
        return s != null && s.rodando;
    }

    public static final int RECUSADO = 0, COMECOU = 1, PEDIR_CAPTURA = 2;

    /** Confere o roteiro na hora. Sem imagem, começa na fila da tela; com imagem, espera a permissão de ver a tela. */
    public static int iniciar(String json) {
        ServicoAutoClick s = ativo;
        if (s == null) return RECUSADO;
        Roteiro r;
        try {
            r = Roteiro.ler(json);
        } catch (JSONException | IllegalArgumentException e) {
            return RECUSADO;
        }
        aviso = null;
        if (r.precisaCaptura) {
            // Para o roteiro da vez (e a captura dele) antes de o Android perguntar de novo.
            s.fila.post(s::terminar);
            pendente = r;
            return PEDIR_CAPTURA;
        }
        s.fila.post(() -> s.comecar(r));
        return COMECOU;
    }

    static void capturaPronta() {
        ServicoAutoClick s = ativo;
        Roteiro r = pendente;
        pendente = null;
        if (s != null && r != null) s.fila.post(() -> s.comecar(r));
    }

    static void capturaRecusada() {
        pendente = null;
        aviso = "O Android não deixou ver a tela, e o roteiro com imagem não começou.";
    }

    /** A captura parou (pela pessoa ou pelo Android): para o roteiro que dependia dela. */
    static void capturaEncerrada() {
        ServicoAutoClick s = ativo;
        if (s != null) s.fila.post(() -> {
            if (s.rodando && s.roteiro != null && s.roteiro.precisaCaptura) s.terminar();
        });
    }

    /** O último aviso para a página, uma vez. */
    public static String aviso() {
        String a = aviso;
        aviso = null;
        return a;
    }

    /** Parte 3: deixa a pessoa marcar os pontos tocando na tela do app da vez. */
    public static boolean marcar(boolean comTempos) {
        ServicoAutoClick s = ativo;
        if (s == null) return false;
        marcados = null;
        s.fila.post(() -> s.abrirMarcacao(comTempos));
        return true;
    }

    /** Entrega uma vez o resultado da marcação. */
    public static String pontosMarcados() {
        String r = marcados;
        marcados = null;
        return r;
    }

    public static void parar() {
        ServicoAutoClick s = ativo;
        if (s != null) s.fila.post(s::terminar);
    }

    @Override
    protected void onServiceConnected() {
        ativo = this;
        busca = new HandlerThread("nordtool-autoclick-busca");
        busca.start();
        filaBusca = new Handler(busca.getLooper());
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent evento) {
        // Só despacha gestos: nenhum evento é lido.
    }

    @Override
    public void onInterrupt() {
        terminar();
    }

    @Override
    public boolean onUnbind(Intent intent) {
        terminar();
        fecharMarcacao();
        ativo = null;
        return super.onUnbind(intent);
    }

    @Override
    public void onDestroy() {
        terminar();
        fecharMarcacao();
        if (busca != null) busca.quitSafely();
        ativo = null;
        super.onDestroy();
    }

    private void abrirMarcacao(boolean comTempos) {
        terminar();
        fecharMarcacao();
        int[] tela = tamanho();
        Marcacao m = new Marcacao(this, tela[0], tela[1], comTempos, json -> {
            marcados = json == null ? "" : json;
            fecharMarcacao();
            voltarAoNordTool();
        });
        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                PixelFormat.TRANSLUCENT);
        try {
            ((WindowManager) getSystemService(WINDOW_SERVICE)).addView(m, lp);
            marcacao = m;
        } catch (RuntimeException e) {
            marcados = "";
        }
    }

    private void fecharMarcacao() {
        Marcacao m = marcacao;
        marcacao = null;
        if (m == null) return;
        try {
            ((WindowManager) getSystemService(WINDOW_SERVICE)).removeView(m);
        } catch (RuntimeException ignorado) {
            // A janela já tinha saído.
        }
    }

    private void voltarAoNordTool() {
        Intent abrir = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (abrir == null) return;
        abrir.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        try {
            startActivity(abrir);
        } catch (RuntimeException ignorado) {
            // A pessoa abre o NordTool à mão; a página lê os pontos quando voltar.
        }
    }

    private void comecar(Roteiro r) {
        // A captura de um roteiro com imagem acabou de ser ligada para este: a parada abaixo não a desliga.
        if (r.precisaCaptura) roteiro = null;
        terminar();
        fecharMarcacao();
        roteiro = r;
        if (!mostrarParar(r.pararEmBaixo)) return;
        passo = 0;
        volta = 0;
        rodando = true;
        int esta = rodada;
        fila.postDelayed(() -> proximo(esta), r.esperaInicialMs);
    }

    private void proximo(int esta) {
        if (!rodando || esta != rodada) return;
        if (passo >= roteiro.passos.size()) {
            passo = 0;
            volta++;
            if (roteiro.repeticoes > 0 && volta >= roteiro.repeticoes) {
                terminar();
                return;
            }
        }
        Roteiro.Passo p = roteiro.passos.get(passo++);
        if (p.tipo == Roteiro.ESPERA) {
            fila.postDelayed(() -> proximo(esta), comVariacao(p.ms));
            return;
        }
        if (p.tipo == Roteiro.IMAGEM) {
            procurar(esta, p, SystemClock.uptimeMillis() + p.limiteMs);
            return;
        }
        if (!dispatchGesture(gesto(p), continuar(esta), fila)) terminar();
    }

    /** Parte 4: procura a imagem nos quadros da captura até achar ou o limite passar. */
    private void procurar(int esta, Roteiro.Passo p, long prazo) {
        if (!rodando || esta != rodada) return;
        Busca.Cinza q = ServicoCaptura.quadro;
        double escala = ServicoCaptura.escala;
        if (q == null || filaBusca == null) {
            semAchar(esta, p, prazo);
            return;
        }
        filaBusca.post(() -> {
            Busca.Achado a = Busca.procurar(q, p.modeloNa(escala));
            fila.post(() -> {
                if (!rodando || esta != rodada) return;
                if (a == null || a.semelhanca < p.semelhanca) semAchar(esta, p, prazo);
                else if (!p.tocar) fila.postDelayed(() -> proximo(esta), comVariacao(roteiro.intervaloMs));
                else tocarEm(esta, a.x / escala, a.y / escala, p.ms);
            });
        });
    }

    private void semAchar(int esta, Roteiro.Passo p, long prazo) {
        if (SystemClock.uptimeMillis() < prazo) fila.postDelayed(() -> procurar(esta, p, prazo), 250);
        else if (p.pararSeNao) terminar();
        else fila.postDelayed(() -> proximo(esta), comVariacao(roteiro.intervaloMs));
    }

    private void tocarEm(int esta, double x, double y, long ms) {
        int[] tela = tamanho();
        int v = roteiro.variacaoPx;
        Path caminho = new Path();
        caminho.moveTo(limitar(x + (v > 0 ? sorte.nextInt(2 * v + 1) - v : 0), tela[0]), limitar(y + (v > 0 ? sorte.nextInt(2 * v + 1) - v : 0), tela[1]));
        GestureDescription g = new GestureDescription.Builder()
                .addStroke(new GestureDescription.StrokeDescription(caminho, 0, Math.max(1, Math.min(ms, GestureDescription.getMaxGestureDuration()))))
                .build();
        if (!dispatchGesture(g, continuar(esta), fila)) terminar();
    }

    private static float limitar(double v, int lado) {
        return (float) Math.max(0, Math.min(lado - 1, v));
    }

    private GestureResultCallback continuar(int esta) {
        return new GestureResultCallback() {
            @Override
            public void onCompleted(GestureDescription gesto) {
                fila.postDelayed(() -> proximo(esta), comVariacao(roteiro.intervaloMs));
            }

            @Override
            public void onCancelled(GestureDescription gesto) {
                // A pessoa tocou na tela no meio do gesto: segue para o próximo passo.
                fila.postDelayed(() -> proximo(esta), comVariacao(roteiro.intervaloMs));
            }
        };
    }

    private GestureDescription gesto(Roteiro.Passo p) {
        int[] tela = tamanho();
        Path caminho = new Path();
        caminho.moveTo(ponto(p.x, tela[0]), ponto(p.y, tela[1]));
        if (p.tipo == Roteiro.DESLIZAR) caminho.lineTo(ponto(p.x2, tela[0]), ponto(p.y2, tela[1]));
        long duracao = Math.max(1, Math.min(p.ms, GestureDescription.getMaxGestureDuration()));
        return new GestureDescription.Builder()
                .addStroke(new GestureDescription.StrokeDescription(caminho, 0, duracao))
                .build();
    }

    private float ponto(double fracao, int lado) {
        int v = roteiro.variacaoPx;
        double px = fracao * (lado - 1) + (v > 0 ? sorte.nextInt(2 * v + 1) - v : 0);
        return (float) Math.max(0, Math.min(lado - 1, px));
    }

    private long comVariacao(long ms) {
        int v = roteiro.variacaoMs;
        return v > 0 ? ms + sorte.nextInt(v + 1) : ms;
    }

    @SuppressWarnings("deprecation")
    private int[] tamanho() {
        WindowManager wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        if (Build.VERSION.SDK_INT >= 30) {
            Rect b = wm.getCurrentWindowMetrics().getBounds();
            return new int[]{b.width(), b.height()};
        }
        DisplayMetrics m = new DisplayMetrics();
        wm.getDefaultDisplay().getRealMetrics(m);
        return new int[]{m.widthPixels, m.heightPixels};
    }

    private boolean mostrarParar(boolean emBaixo) {
        WindowManager wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        TextView b = new TextView(this);
        b.setText("■  Parar auto click");
        b.setTextColor(Color.WHITE);
        b.setTextSize(16);
        int d = (int) getResources().getDisplayMetrics().density;
        b.setPadding(20 * d, 12 * d, 20 * d, 12 * d);
        GradientDrawable fundo = new GradientDrawable();
        fundo.setColor(0xF0C62828);
        fundo.setCornerRadius(24 * d);
        b.setBackground(fundo);
        b.setContentDescription("Parar auto click");
        b.setOnClickListener(v -> terminar());
        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT);
        lp.gravity = (emBaixo ? Gravity.BOTTOM : Gravity.TOP) | Gravity.CENTER_HORIZONTAL;
        lp.y = 48 * d;
        try {
            wm.addView(b, lp);
            botaoParar = b;
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    private void terminar() {
        if (roteiro != null && roteiro.precisaCaptura) ServicoCaptura.desligar(this);
        rodando = false;
        rodada++;
        fila.removeCallbacksAndMessages(null);
        TextView b = botaoParar;
        botaoParar = null;
        if (b != null) {
            try {
                ((WindowManager) getSystemService(WINDOW_SERVICE)).removeView(b);
            } catch (RuntimeException ignorado) {
                // A janela já tinha saído.
            }
        }
    }
}
