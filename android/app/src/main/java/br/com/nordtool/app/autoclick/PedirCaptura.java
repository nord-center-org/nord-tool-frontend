package br.com.nordtool.app.autoclick;

import android.app.Activity;
import android.content.Intent;
import android.media.projection.MediaProjectionManager;
import android.os.Bundle;

/** Pede ao Android a permissão de ver a tela para um roteiro com imagem (E114 parte 4); o Android pergunta toda vez. */
public final class PedirCaptura extends Activity {
    private static final int PEDIDO = 1;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        MediaProjectionManager mpm = (MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE);
        try {
            startActivityForResult(mpm.createScreenCaptureIntent(), PEDIDO);
        } catch (RuntimeException e) {
            ServicoAutoClick.capturaRecusada();
            finish();
        }
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        super.onActivityResult(pedido, resultado, dados);
        if (pedido == PEDIDO && resultado == RESULT_OK && dados != null) {
            ServicoCaptura.ligar(this, resultado, dados);
            moveTaskToBack(true);
        } else {
            ServicoAutoClick.capturaRecusada();
        }
        finish();
    }
}
