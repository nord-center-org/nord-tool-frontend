package br.com.nordtool.app.controle;

/**
 * Estado do controle e o relatório HID que vai para o computador: um gamepad genérico (o Windows reconhece sem
 * driver e a Steam mapeia pelo Steam Input) com 16 botões, direcional e 6 eixos de 8 bits.
 * Ordem do relatório (sem o ID): botões (2 bytes), direcional (4 bits + 4 de folga), X, Y, Rx, Ry, Z, Rz.
 */
final class Gamepad {

    static final int ID = 1;
    static final int A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, SELECT = 6, START = 7, L3 = 8, R3 = 9, GUIA = 10, LT = 11, RT = 12;
    /**
     * Eixos: analógico esquerdo (X, Y) e direito (Rx, Ry). Z e Rz ficam em 0: os gatilhos da tela são digitais e vão
     * como os botões 12 (LT) e 13 (RT), porque a Steam não mapeia no "Definir layout" um eixo que só vai de 0 ao máximo.
     */
    static final int EIXO_X = 0, EIXO_Y = 1, EIXO_RX = 2, EIXO_RY = 3, EIXO_LT = 4, EIXO_RT = 5;
    /** Direcional solto (fora de 0 a 7: o HID lê como "sem direção"). */
    static final int SEM_DIRECAO = 8;

    static final byte[] DESCRITOR = bytes(
            0x05, 0x01, 0x09, 0x05, 0xA1, 0x01, 0x85, ID,      // Generic Desktop, Game Pad, Collection, Report ID
            0x05, 0x09, 0x19, 0x01, 0x29, 0x10, 0x15, 0x00,    // Button 1 a 16
            0x25, 0x01, 0x75, 0x01, 0x95, 0x10, 0x81, 0x02,
            0x05, 0x01, 0x09, 0x39, 0x15, 0x00, 0x25, 0x07,    // Hat switch 0 a 7 (0 = cima, sentido horário)
            0x35, 0x00, 0x46, 0x3B, 0x01, 0x65, 0x14, 0x75,
            0x04, 0x95, 0x01, 0x81, 0x42,
            0x65, 0x00, 0x45, 0x00, 0x75, 0x04, 0x95, 0x01,    // 4 bits de folga
            0x81, 0x03,
            0x09, 0x30, 0x09, 0x31, 0x09, 0x33, 0x09, 0x34,    // X, Y, Rx, Ry, Z, Rz de 0 a 255
            0x09, 0x32, 0x09, 0x35, 0x15, 0x00, 0x26, 0xFF,
            0x00, 0x75, 0x08, 0x95, 0x06, 0x81, 0x02,
            0xC0);

    private int botoes;
    private int direcao = SEM_DIRECAO;
    private final int[] eixos = {128, 128, 128, 128, 0, 0};

    synchronized void limparBotoes() {
        botoes = 0;
        direcao = SEM_DIRECAO;
        eixos[EIXO_LT] = eixos[EIXO_RT] = 0;
    }

    synchronized void botao(int indice, boolean apertado) {
        if (apertado) botoes |= 1 << indice; else botoes &= ~(1 << indice);
    }

    synchronized void direcional(boolean cima, boolean baixo, boolean esquerda, boolean direita) {
        direcao = direcao(cima, baixo, esquerda, direita);
    }

    /** Analógico (lado 0 = esquerdo, 1 = direito) com x e y de -1 a 1 (y positivo = para baixo). */
    synchronized void analogico(int lado, float x, float y) {
        eixos[lado * 2] = eixo(x);
        eixos[lado * 2 + 1] = eixo(y);
    }

    synchronized byte[] relatorio() {
        byte[] r = new byte[9];
        r[0] = (byte) botoes;
        r[1] = (byte) (botoes >> 8);
        r[2] = (byte) direcao;
        for (int i = 0; i < 6; i++) r[3 + i] = (byte) eixos[i];
        return r;
    }

    /** 0 = cima, 1 = cima e direita … 7 = cima e esquerda; direções opostas se anulam. */
    static int direcao(boolean cima, boolean baixo, boolean esquerda, boolean direita) {
        int v = (cima == baixo ? 0 : cima ? -1 : 1), h = (esquerda == direita ? 0 : esquerda ? -1 : 1);
        if (v == 0 && h == 0) return SEM_DIRECAO;
        if (v == -1) return h == 0 ? 0 : h == 1 ? 1 : 7;
        if (v == 1) return h == 0 ? 4 : h == 1 ? 3 : 5;
        return h == 1 ? 2 : 6;
    }

    static int eixo(float valor) {
        float v = Math.max(-1f, Math.min(1f, valor));
        return Math.round(127.5f + v * 127.5f);
    }

    private static byte[] bytes(int... valores) {
        byte[] b = new byte[valores.length];
        for (int i = 0; i < valores.length; i++) b[i] = (byte) valores[i];
        return b;
    }
}
