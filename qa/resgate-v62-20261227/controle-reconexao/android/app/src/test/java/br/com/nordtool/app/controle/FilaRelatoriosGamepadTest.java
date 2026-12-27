package br.com.nordtool.app.controle;

import java.util.Arrays;

/** Prova determinística do contrato HID, executável por javac/java sem SDK ou dispositivo. */
public final class FilaRelatoriosGamepadTest {
    private static void igual(byte[] a, byte[] b, String detalhe) {
        if (!Arrays.equals(a, b)) throw new AssertionError(detalhe + ": " + Arrays.toString(a));
    }
    private static void ok(boolean condicao, String detalhe) {
        if (!condicao) throw new AssertionError(detalhe);
    }
    public static void main(String[] args) {
        Gamepad g = new Gamepad();
        byte[] neutro = g.relatorio();
        igual(neutro, new byte[]{0,0,8,(byte)128,(byte)128,(byte)128,(byte)128,0,0}, "centros e gatilhos legados");
        g.analogico(0, -1, 1);
        byte[] esquerdo = g.relatorio();
        igual(esquerdo, new byte[]{0,0,8,0,(byte)255,(byte)128,(byte)128,0,0}, "esquerdo isolado");
        g.analogico(0, 0, 0);
        g.analogico(1, 1,-1);
        byte[] direito = g.relatorio();
        igual(direito, new byte[]{0,0,8,(byte)128,(byte)128,(byte)255,0,0,0}, "direito isolado");
        g.analogico(1, 0,0); g.botao(Gamepad.LT,true); g.botao(Gamepad.RT,true);
        igual(g.relatorio(),new byte[]{0,24,8,(byte)128,(byte)128,(byte)128,(byte)128,0,0},"gatilhos digitais preservados");
        FilaRelatoriosGamepad f = new FilaRelatoriosGamepad();
        f.receber(direito);
        ok(f.proximo()==null,"descarta offline");
        f.trocarConexao(true);
        f.receber(esquerdo);
        igual(f.proximo(),neutro,"primeiro neutro mesmo com nova entrada");
        igual(f.ultimoOuNeutro(),neutro,"GET_REPORT neutro antes da confirmação");
        f.confirmar(neutro);
        igual(f.proximo(),esquerdo,"entrada nova após neutro");
        f.confirmar(esquerdo);
        f.receber(direito);
        f.trocarConexao(false);
        ok(!f.temPendente() && f.proximo()==null,"descarta pendência ao desconectar");
        igual(f.ultimoOuNeutro(),neutro,"não reutiliza cache anterior");
        f.trocarConexao(true);
        igual(f.proximo(),neutro,"reconexão neutra");
        igual(f.proximo(),neutro,"reenvia neutro se transporte não confirmou");
        f.confirmar(neutro);
        ok(f.proximo()==null,"não vaza direita antiga");
        f.receber(direito); igual(f.proximo(),direito,"novo movimento direito");
        f.confirmar(direito); f.receber(neutro); igual(f.proximo(),neutro,"soltar volta ao centro");
        f.confirmar(neutro); f.receber(neutro); ok(f.proximo()==null,"suprime neutro duplicado");
        System.out.println("OK: eixos, gatilhos, desconexão, neutro prioritário, cache e release");
    }
}
