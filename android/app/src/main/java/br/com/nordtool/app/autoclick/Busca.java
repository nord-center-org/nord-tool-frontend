package br.com.nordtool.app.autoclick;

/**
 * Procura uma imagem modelo num quadro da tela, em tons de cinza (SPEC-40 E114 parte 4). Correlação normalizada,
 * primeiro com as duas imagens reduzidas à metade e depois ajustada em volta do melhor lugar. Nada sai do aparelho.
 */
final class Busca {
    /** Imagem em tons de cinza, 0 a 255, linha a linha. */
    static final class Cinza {
        final int largura, altura;
        final int[] px;

        Cinza(int largura, int altura, int[] px) {
            this.largura = largura;
            this.altura = altura;
            this.px = px;
        }

        /** Reduz (ou amplia) por vizinho mais próximo. */
        Cinza escalar(double fator) {
            int l = Math.max(1, (int) Math.round(largura * fator)), a = Math.max(1, (int) Math.round(altura * fator));
            int[] novo = new int[l * a];
            for (int y = 0; y < a; y++) {
                int oy = Math.min(altura - 1, (int) (y / fator));
                for (int x = 0; x < l; x++) novo[y * l + x] = px[oy * largura + Math.min(largura - 1, (int) (x / fator))];
            }
            return new Cinza(l, a, novo);
        }
    }

    /** Centro do melhor lugar, no quadro, e a semelhança de 0 a 1. */
    static final class Achado {
        final int x, y;
        final double semelhanca;

        Achado(int x, int y, double semelhanca) {
            this.x = x;
            this.y = y;
            this.semelhanca = semelhanca;
        }
    }

    static Achado procurar(Cinza tela, Cinza modelo) {
        if (modelo.largura > tela.largura || modelo.altura > tela.altura || modelo.largura < 4 || modelo.altura < 4) return null;
        int x0 = 0, y0 = 0, x1 = tela.largura - modelo.largura, y1 = tela.altura - modelo.altura;
        if (modelo.largura >= 12 && modelo.altura >= 12) {
            Cinza t2 = tela.escalar(0.5), m2 = modelo.escalar(0.5);
            int[] g = melhorLugar(t2, m2, 0, 0, t2.largura - m2.largura, t2.altura - m2.altura);
            x0 = Math.max(0, g[0] * 2 - 3);
            y0 = Math.max(0, g[1] * 2 - 3);
            x1 = Math.min(x1, g[0] * 2 + 3);
            y1 = Math.min(y1, g[1] * 2 + 3);
        }
        int[] f = melhorLugar(tela, modelo, x0, y0, x1, y1);
        return new Achado(f[0] + modelo.largura / 2, f[1] + modelo.altura / 2, Math.max(0, ncc(tela, modelo, f[0], f[1])));
    }

    private static int[] melhorLugar(Cinza tela, Cinza modelo, int x0, int y0, int x1, int y1) {
        double melhor = -2;
        int mx = x0, my = y0;
        for (int y = y0; y <= y1; y++) {
            for (int x = x0; x <= x1; x++) {
                double s = ncc(tela, modelo, x, y);
                if (s > melhor) {
                    melhor = s;
                    mx = x;
                    my = y;
                }
            }
        }
        return new int[]{mx, my};
    }

    private static double ncc(Cinza tela, Cinza modelo, int ox, int oy) {
        long st = 0, sm = 0, stt = 0, smm = 0, stm = 0;
        int n = modelo.largura * modelo.altura;
        for (int y = 0; y < modelo.altura; y++) {
            int lt = (oy + y) * tela.largura + ox, lm = y * modelo.largura;
            for (int x = 0; x < modelo.largura; x++) {
                int t = tela.px[lt + x], m = modelo.px[lm + x];
                st += t;
                sm += m;
                stt += (long) t * t;
                smm += (long) m * m;
                stm += (long) t * m;
            }
        }
        double vt = stt - (double) st * st / n, vm = smm - (double) sm * sm / n;
        if (vt <= 1e-6 || vm <= 1e-6) return vt <= 1e-6 && vm <= 1e-6 && Math.abs((double) st / n - (double) sm / n) < 8 ? 1 : 0;
        return (stm - (double) st * sm / n) / Math.sqrt(vt * vm);
    }
}
