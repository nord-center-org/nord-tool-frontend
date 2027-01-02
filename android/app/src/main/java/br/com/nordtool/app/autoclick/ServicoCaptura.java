package br.com.nordtool.app.autoclick;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.Image;
import android.media.ImageReader;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.util.DisplayMetrics;
import android.view.WindowManager;

import java.nio.ByteBuffer;

import br.com.nordtool.app.R;

/**
 * Vê a tela só enquanto roda um roteiro com imagem (SPEC-40 E114 parte 4), com a notificação fixa avisando. Guarda o
 * último quadro reduzido, em tons de cinza, na memória; nada é salvo nem enviado.
 */
public final class ServicoCaptura extends Service {
    static final int LARGURA = 360;
    private static final String CANAL = "nordtool-autoclick-captura";
    private static final int NOTIFICACAO = 7114;

    /** O último quadro (null se ainda não chegou) e quanto ele é menor que a tela. */
    static volatile Busca.Cinza quadro;
    static volatile double escala = 1;
    private static volatile ServicoCaptura ativo;

    private MediaProjection projecao;
    private VirtualDisplay tela;
    private ImageReader leitor;
    private HandlerThread linha;

    static void ligar(Context contexto, int resultado, Intent dados) {
        Intent i = new Intent(contexto, ServicoCaptura.class).putExtra("resultado", resultado).putExtra("dados", dados);
        if (Build.VERSION.SDK_INT >= 26) contexto.startForegroundService(i);
        else contexto.startService(i);
    }

    static void desligar(Context contexto) {
        quadro = null;
        contexto.stopService(new Intent(contexto, ServicoCaptura.class));
    }

    @Override
    @SuppressWarnings("deprecation")
    public int onStartCommand(Intent intencao, int flags, int id) {
        if (intencao == null) return START_NOT_STICKY;
        if (ativo != null) {
            ServicoAutoClick.capturaRecusada();
            return START_NOT_STICKY;
        }
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CANAL, "Auto click vendo a tela", NotificationManager.IMPORTANCE_LOW));
            b = new Notification.Builder(this, CANAL);
        } else {
            b = new Notification.Builder(this);
        }
        Notification aviso = b.setSmallIcon(R.drawable.ic_notificacao).setOngoing(true)
                .setContentTitle("Auto click vendo a tela")
                .setContentText("Procura as imagens do roteiro. Para quando o roteiro termina ou você toca em Parar.")
                .build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIFICACAO, aviso, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION);
        else startForeground(NOTIFICACAO, aviso);

        Intent dados = intencao.getParcelableExtra("dados");
        MediaProjectionManager mpm = (MediaProjectionManager) getSystemService(MEDIA_PROJECTION_SERVICE);
        try {
            projecao = dados == null ? null : mpm.getMediaProjection(intencao.getIntExtra("resultado", 0), dados);
        } catch (RuntimeException e) {
            projecao = null;
        }
        if (projecao == null) {
            ServicoAutoClick.capturaRecusada();
            stopSelf();
            return START_NOT_STICKY;
        }
        ativo = this;
        linha = new HandlerThread("nordtool-autoclick-captura");
        linha.start();
        Handler h = new Handler(linha.getLooper());
        projecao.registerCallback(new MediaProjection.Callback() {
            @Override
            public void onStop() {
                stopSelf();
            }
        }, h);

        DisplayMetrics m = new DisplayMetrics();
        ((WindowManager) getSystemService(WINDOW_SERVICE)).getDefaultDisplay().getRealMetrics(m);
        escala = (double) LARGURA / m.widthPixels;
        int l = LARGURA, a = Math.max(1, (int) Math.round(m.heightPixels * escala));
        leitor = ImageReader.newInstance(l, a, PixelFormat.RGBA_8888, 2);
        leitor.setOnImageAvailableListener(r -> ler(r, l, a), h);
        tela = projecao.createVirtualDisplay("nordtool-autoclick", l, a, m.densityDpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                leitor.getSurface(), null, h);
        ServicoAutoClick.capturaPronta();
        return START_NOT_STICKY;
    }

    private static void ler(ImageReader r, int l, int a) {
        try (Image img = r.acquireLatestImage()) {
            if (img == null) return;
            Image.Plane p = img.getPlanes()[0];
            ByteBuffer dados = p.getBuffer();
            int passo = p.getPixelStride(), linhaBytes = p.getRowStride();
            int[] cinza = new int[l * a];
            for (int y = 0; y < a; y++) {
                for (int x = 0; x < l; x++) {
                    int i = y * linhaBytes + x * passo;
                    int rr = dados.get(i) & 0xff, gg = dados.get(i + 1) & 0xff, bb = dados.get(i + 2) & 0xff;
                    cinza[y * l + x] = (rr * 77 + gg * 150 + bb * 29) >> 8;
                }
            }
            quadro = new Busca.Cinza(l, a, cinza);
        } catch (RuntimeException ignorado) {
            // Quadro perdido: vem outro.
        }
    }

    @Override
    public void onDestroy() {
        ativo = null;
        quadro = null;
        if (tela != null) tela.release();
        if (leitor != null) leitor.close();
        if (projecao != null) projecao.stop();
        if (linha != null) linha.quitSafely();
        ServicoAutoClick.capturaEncerrada();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intencao) {
        return null;
    }
}
