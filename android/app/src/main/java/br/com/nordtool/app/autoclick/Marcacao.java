package br.com.nordtool.app.autoclick;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.view.Gravity;
import android.view.MotionEvent;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * Marcar os pontos do roteiro tocando na tela (SPEC-40 E114 parte 3). Uma camada por cima do app da vez guarda cada
 * toque e cada deslize em fração da tela (e, se a pessoa quiser, o tempo entre eles como espera). Os toques ficam na
 * camada: o app de baixo não recebe nada enquanto marca.
 */
@SuppressLint("ViewConstructor")
final class Marcacao extends FrameLayout {
    interface Fim {
        void pronto(String json);
    }

    private static final int LIMITE_TOQUE_DP = 24;

    private final int largura, altura;
    private final boolean comTempos;
    private final float densidade;
    private final Fim fim;
    private final JSONArray passos = new JSONArray();
    private final List<float[]> pontos = new ArrayList<>();
    private final Paint tinta = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final TextView contagem;
    private float x0, y0;
    private long inicio, ultimoFim;

    Marcacao(Context contexto, int largura, int altura, boolean comTempos, Fim fim) {
        super(contexto);
        this.largura = largura;
        this.altura = altura;
        this.comTempos = comTempos;
        this.fim = fim;
        densidade = getResources().getDisplayMetrics().density;
        setWillNotDraw(false);
        setBackgroundColor(0x33000000);
        tinta.setTextAlign(Paint.Align.CENTER);
        tinta.setTextSize(14 * densidade);

        LinearLayout barra = new LinearLayout(contexto);
        barra.setOrientation(LinearLayout.HORIZONTAL);
        barra.setGravity(Gravity.CENTER_VERTICAL);
        barra.setBackgroundColor(0xF0102A43);
        barra.setClickable(true);
        int d = (int) densidade;
        barra.setPadding(12 * d, 10 * d, 12 * d, 10 * d);
        contagem = texto(contexto, "Toque ou deslize nos pontos do roteiro", 0);
        barra.addView(contagem, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        TextView cancelar = texto(contexto, "Cancelar", 0xFF8A1C1C);
        cancelar.setOnClickListener(v -> fim.pronto(null));
        barra.addView(cancelar);
        TextView concluir = texto(contexto, "Concluir", 0xFF1D6F42);
        concluir.setOnClickListener(v -> fim.pronto(resultado()));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.leftMargin = 8 * d;
        barra.addView(concluir, lp);
        FrameLayout.LayoutParams topo = new FrameLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT, Gravity.TOP);
        topo.topMargin = 32 * d;
        addView(barra, topo);
    }

    private TextView texto(Context contexto, String valor, int fundo) {
        TextView t = new TextView(contexto);
        t.setText(valor);
        t.setTextColor(Color.WHITE);
        t.setTextSize(14);
        int d = (int) densidade;
        if (fundo != 0) {
            t.setBackgroundColor(fundo);
            t.setPadding(12 * d, 8 * d, 12 * d, 8 * d);
        }
        return t;
    }

    @SuppressLint("ClickableViewAccessibility")
    @Override
    public boolean onTouchEvent(MotionEvent e) {
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                x0 = e.getRawX();
                y0 = e.getRawY();
                inicio = e.getEventTime();
                return true;
            case MotionEvent.ACTION_UP:
                guardar(e.getRawX(), e.getRawY(), e.getEventTime());
                return true;
            default:
                return true;
        }
    }

    private void guardar(float x1, float y1, long agora) {
        if (passos.length() >= Roteiro.MAX_PASSOS - 1) return;
        try {
            if (comTempos && ultimoFim > 0) {
                long espera = Math.min(3_600_000, inicio - ultimoFim);
                if (espera >= 50) passos.put(new JSONObject().put("tipo", "espera").put("ms", espera));
            }
            long ms = Math.max(20, Math.min(60_000, agora - inicio));
            boolean deslize = Math.hypot(x1 - x0, y1 - y0) > LIMITE_TOQUE_DP * densidade;
            JSONObject p = new JSONObject().put("tipo", deslize ? "deslizar" : "toque").put("x", fracao(x0, largura)).put("y", fracao(y0, altura)).put("ms", ms);
            if (deslize) p.put("x2", fracao(x1, largura)).put("y2", fracao(y1, altura));
            passos.put(p);
        } catch (JSONException ignorado) {
            return;
        }
        ultimoFim = agora;
        pontos.add(new float[]{x0, y0, x1, y1});
        contagem.setText(pontos.size() == 1 ? "1 ponto marcado" : pontos.size() + " pontos marcados");
        invalidate();
    }

    private static double fracao(float v, int lado) {
        return Math.round(Math.max(0, Math.min(1, v / Math.max(1, lado - 1))) * 10_000) / 10_000.0;
    }

    private String resultado() {
        try {
            return new JSONObject().put("passos", passos).toString();
        } catch (JSONException e) {
            return null;
        }
    }

    @Override
    protected void onDraw(Canvas tela) {
        super.onDraw(tela);
        int[] aqui = new int[2];
        getLocationOnScreen(aqui);
        float raio = 14 * densidade;
        for (int i = 0; i < pontos.size(); i++) {
            float[] p = pontos.get(i);
            float ax = p[0] - aqui[0], ay = p[1] - aqui[1], bx = p[2] - aqui[0], by = p[3] - aqui[1];
            tinta.setColor(0xE61D4ED8);
            tinta.setStrokeWidth(4 * densidade);
            if (Math.hypot(bx - ax, by - ay) > LIMITE_TOQUE_DP * densidade) tela.drawLine(ax, ay, bx, by, tinta);
            tela.drawCircle(ax, ay, raio, tinta);
            tinta.setColor(Color.WHITE);
            tela.drawText(String.valueOf(i + 1), ax, ay + 5 * densidade, tinta);
        }
    }
}
