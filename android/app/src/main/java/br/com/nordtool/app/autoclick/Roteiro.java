package br.com.nordtool.app.autoclick;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Roteiro do auto click (SPEC-40 E114), montado pela página e conferido aqui antes de rodar. */
final class Roteiro {
    static final int TOQUE = 0, DESLIZAR = 1, ESPERA = 2;
    static final int MAX_PASSOS = 200;

    /** Um passo: posição em fração da tela (0 a 1) e duração do gesto ou da espera, em milissegundos. */
    static final class Passo {
        final int tipo;
        final double x, y, x2, y2;
        final long ms;

        Passo(int tipo, double x, double y, double x2, double y2, long ms) {
            this.tipo = tipo;
            this.x = x;
            this.y = y;
            this.x2 = x2;
            this.y2 = y2;
            this.ms = ms;
        }
    }

    final List<Passo> passos;
    /** 0 repete até a pessoa tocar em Parar. */
    final int repeticoes;
    final long intervaloMs, esperaInicialMs;
    final int variacaoPx, variacaoMs;
    final boolean pararEmBaixo;

    private Roteiro(List<Passo> passos, int repeticoes, long intervaloMs, long esperaInicialMs, int variacaoPx, int variacaoMs, boolean pararEmBaixo) {
        this.passos = Collections.unmodifiableList(passos);
        this.repeticoes = repeticoes;
        this.intervaloMs = intervaloMs;
        this.esperaInicialMs = esperaInicialMs;
        this.variacaoPx = variacaoPx;
        this.variacaoMs = variacaoMs;
        this.pararEmBaixo = pararEmBaixo;
    }

    static Roteiro ler(String json) throws JSONException {
        JSONObject o = new JSONObject(json == null ? "" : json);
        JSONArray lista = o.getJSONArray("passos");
        if (lista.length() == 0 || lista.length() > MAX_PASSOS) throw new IllegalArgumentException("passos");
        List<Passo> passos = new ArrayList<>();
        boolean temGesto = false;
        for (int i = 0; i < lista.length(); i++) {
            JSONObject p = lista.getJSONObject(i);
            String tipo = p.getString("tipo");
            long ms = faixa(p.getLong("ms"), 1, "espera".equals(tipo) ? 3_600_000 : 60_000);
            switch (tipo) {
                case "toque":
                    passos.add(new Passo(TOQUE, fracao(p, "x"), fracao(p, "y"), 0, 0, ms));
                    temGesto = true;
                    break;
                case "deslizar":
                    passos.add(new Passo(DESLIZAR, fracao(p, "x"), fracao(p, "y"), fracao(p, "x2"), fracao(p, "y2"), ms));
                    temGesto = true;
                    break;
                case "espera":
                    passos.add(new Passo(ESPERA, 0, 0, 0, 0, ms));
                    break;
                default:
                    throw new IllegalArgumentException("tipo");
            }
        }
        if (!temGesto) throw new IllegalArgumentException("sem gesto");
        return new Roteiro(passos,
                (int) faixa(o.optLong("repeticoes", 1), 0, 100_000),
                faixa(o.optLong("intervaloMs", 100), 20, 600_000),
                faixa(o.optLong("esperaInicialMs", 3000), 0, 60_000),
                (int) faixa(o.optLong("variacaoPx", 0), 0, 100),
                (int) faixa(o.optLong("variacaoMs", 0), 0, 5000),
                "base".equals(o.optString("parar")));
    }

    private static double fracao(JSONObject p, String campo) throws JSONException {
        double v = p.getDouble(campo);
        if (!(v >= 0 && v <= 1)) throw new IllegalArgumentException(campo);
        return v;
    }

    private static long faixa(long v, long min, long max) {
        if (v < min || v > max) throw new IllegalArgumentException("faixa");
        return v;
    }
}
