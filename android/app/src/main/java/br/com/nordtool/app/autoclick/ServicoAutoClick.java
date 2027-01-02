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

    public static boolean ligado() {
        return ativo != null;
    }

    public static boolean rodando() {
        ServicoAutoClick s = ativo;
        return s != null && s.rodando;
    }

    /** Confere o roteiro na hora (falso se o serviço está desligado ou o roteiro é inválido) e começa na fila da tela. */
    public static boolean iniciar(String json) {
        ServicoAutoClick s = ativo;
        if (s == null) return false;
        Roteiro r;
        try {
            r = Roteiro.ler(json);
        } catch (JSONException | IllegalArgumentException e) {
            return false;
        }
        s.fila.post(() -> s.comecar(r));
        return true;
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
        GestureResultCallback depois = new GestureResultCallback() {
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
        if (!dispatchGesture(gesto(p), depois, fila)) terminar();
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
