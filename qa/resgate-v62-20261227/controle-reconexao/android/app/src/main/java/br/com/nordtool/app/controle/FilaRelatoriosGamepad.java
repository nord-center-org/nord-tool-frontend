package br.com.nordtool.app.controle;

import java.util.Arrays;

/** Fila de uma conexão HID. A primeira mensagem da sessão é sempre neutra.
 * Chamadas serializadas pela trava do transporte; nenhuma entrada de uma sessão anterior é reutilizada.
 */
final class FilaRelatoriosGamepad {
    private byte[] pendente;
    private byte[] ultimo;
    private boolean conectado;
    private boolean neutroPendente;

    void trocarConexao(boolean conectou) {
        conectado = conectou;
        pendente = ultimo = null;
        neutroPendente = conectou;
    }

    void receber(byte[] dados) {
        if (conectado) pendente = dados.clone();
    }

    byte[] proximo() {
        if (!conectado) return null;
        if (neutroPendente) return new Gamepad().relatorio();
        byte[] r = pendente;
        pendente = null;
        return Arrays.equals(r, ultimo) ? null : r;
    }

    void confirmar(byte[] r) {
        if (!conectado) return;
        ultimo = r.clone();
        neutroPendente = false;
    }

    boolean temPendente() { return conectado && (neutroPendente || pendente != null); }

    byte[] ultimoOuNeutro() { return ultimo == null ? new Gamepad().relatorio() : ultimo.clone(); }
}
