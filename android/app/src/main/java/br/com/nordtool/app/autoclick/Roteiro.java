package br.com.nordtool.app.autoclick;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Roteiro do auto click (SPEC-40 E114), montado pela página e conferido aqui antes de rodar. */
final class Roteiro {
    static final int TOQUE = 0, DESLIZAR = 1, ESPERA = 2, IMAGEM = 3;
    static final int MAX_PASSOS = 200, MAX_IMAGENS = 20;

    /** Um passo: posição em fração da tela (0 a 1) e duração do gesto ou da espera, em milissegundos. */
    static final class Passo {
        final int tipo;
        final double x, y, x2, y2;
        final long ms;

        /** Parte 4: a imagem a procurar (em tons de cinza, no tamanho do print da tela), o limite e o que fazer. */
        final Busca.Cinza modelo;
        final double semelhanca;
        final long limiteMs;
        final boolean tocar, pararSeNao;
        private Busca.Cinza escalado;
        private double escalaDoEscalado;

        Passo(int tipo, double x, double y, double x2, double y2, long ms) {
            this(tipo, x, y, x2, y2, ms, null, 0, 0, false, false);
        }

        Passo(int tipo, double x, double y, double x2, double y2, long ms, Busca.Cinza modelo, double semelhanca, long limiteMs, boolean tocar, boolean pararSeNao) {
            this.tipo = tipo;
            this.x = x;
            this.y = y;
            this.x2 = x2;
            this.y2 = y2;
            this.ms = ms;
            this.modelo = modelo;
            this.semelhanca = semelhanca;
            this.limiteMs = limiteMs;
            this.tocar = tocar;
            this.pararSeNao = pararSeNao;
        }

        /** O modelo no tamanho do quadro reduzido da captura. */
        synchronized Busca.Cinza modeloNa(double escala) {
            if (escalado == null || escalaDoEscalado != escala) {
                escalado = modelo.escalar(escala);
                escalaDoEscalado = escala;
            }
            return escalado;
        }
    }

    final List<Passo> passos;
    /** 0 repete até a pessoa tocar em Parar. */
    final int repeticoes;
    final long intervaloMs, esperaInicialMs;
    final int variacaoPx, variacaoMs;
    final boolean pararEmBaixo;
    /** Tem passo de imagem: precisa da captura de tela, pedida ao Android a cada roteiro. */
    final boolean precisaCaptura;

    private Roteiro(List<Passo> passos, int repeticoes, long intervaloMs, long esperaInicialMs, int variacaoPx, int variacaoMs, boolean pararEmBaixo, boolean precisaCaptura) {
        this.passos = Collections.unmodifiableList(passos);
        this.repeticoes = repeticoes;
        this.intervaloMs = intervaloMs;
        this.esperaInicialMs = esperaInicialMs;
        this.variacaoPx = variacaoPx;
        this.variacaoMs = variacaoMs;
        this.pararEmBaixo = pararEmBaixo;
        this.precisaCaptura = precisaCaptura;
    }

    static Roteiro ler(String json) throws JSONException {
        JSONObject o = new JSONObject(json == null ? "" : json);
        JSONArray lista = o.getJSONArray("passos");
        if (lista.length() == 0 || lista.length() > MAX_PASSOS) throw new IllegalArgumentException("passos");
        List<Passo> passos = new ArrayList<>();
        boolean temGesto = false;
        int imagens = 0;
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
                case "imagem":
                    if (++imagens > MAX_IMAGENS) throw new IllegalArgumentException("imagens");
                    double semelhanca = p.getDouble("semelhanca");
                    if (!(semelhanca >= 0.5 && semelhanca <= 0.99)) throw new IllegalArgumentException("semelhanca");
                    boolean tocar = "tocar".equals(p.getString("seAchar"));
                    passos.add(new Passo(IMAGEM, 0, 0, 0, 0, ms, modelo(p.getString("modelo")), semelhanca,
                            faixa(p.getLong("limiteMs"), 250, 600_000), tocar, "parar".equals(p.getString("seNaoAchar"))));
                    temGesto |= tocar;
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
                "base".equals(o.optString("parar")),
                imagens > 0);
    }

    /** PNG ou JPEG em base64, de 8×8 a 800×800 pixels, vira tons de cinza. */
    private static Busca.Cinza modelo(String base64) {
        if (base64.length() > 600_000) throw new IllegalArgumentException("modelo grande");
        byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
        Bitmap b = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
        if (b == null) throw new IllegalArgumentException("modelo");
        int l = b.getWidth(), a = b.getHeight();
        if (l < 8 || a < 8 || l > 800 || a > 800) throw new IllegalArgumentException("modelo tamanho");
        int[] px = new int[l * a];
        b.getPixels(px, 0, l, 0, 0, l, a);
        b.recycle();
        for (int i = 0; i < px.length; i++) {
            int c = px[i];
            px[i] = (((c >> 16) & 0xff) * 77 + ((c >> 8) & 0xff) * 150 + (c & 0xff) * 29) >> 8;
        }
        return new Busca.Cinza(l, a, px);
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
