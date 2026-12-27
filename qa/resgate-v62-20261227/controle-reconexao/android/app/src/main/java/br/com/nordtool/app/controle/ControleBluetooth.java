package br.com.nordtool.app.controle;

import android.annotation.SuppressLint;
import android.annotation.TargetApi;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothHidDevice;
import android.bluetooth.BluetoothHidDeviceAppQosSettings;
import android.bluetooth.BluetoothHidDeviceAppSdpSettings;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Process;
import android.os.SystemClock;

import java.util.ArrayList;
import java.util.List;

/**
 * O celular como dispositivo HID (perfil HID Device do Android 9+): registra o gamepad, conecta ao computador
 * pareado e manda os relatórios. As permissões (BLUETOOTH_CONNECT no Android 12+) são conferidas pela tela antes.
 */
@TargetApi(28)
@SuppressLint("MissingPermission")
final class ControleBluetooth {

    interface Ouvinte {
        void estado(String texto, boolean conectado);
    }

    private final Context contexto;
    private final Ouvinte ouvinte;
    private final String nome;
    private final SharedPreferences preferencias;
    private BluetoothAdapter adaptador;
    private volatile BluetoothHidDevice hid;
    private volatile BluetoothDevice host;
    private boolean registrado;


    /**
     * v4: o envio sai da linha da tela e junta os toques. Antes, cada movimento do analógico (até 240 por segundo
     * em alguns celulares) virava um relatório, e a fila do Bluetooth crescia mais rápido do que o PC lia: o atraso
     * aumentava enquanto se jogava. Agora vai no máximo um relatório a cada {@link #INTERVALO_MS}, sempre o mais novo.
     */
    static final long INTERVALO_MS = 8;
    private final HandlerThread linhaEnvio = new HandlerThread("nordtool-controle", Process.THREAD_PRIORITY_URGENT_DISPLAY);
    private final Handler envio;
    private final Object trava = new Object();
    private final FilaRelatoriosGamepad fila = new FilaRelatoriosGamepad();
    private boolean agendado;
    private long ultimoEnvio;
    private long geracao;

    ControleBluetooth(Context contexto, Ouvinte ouvinte, String nome) {
        linhaEnvio.start();
        envio = new Handler(linhaEnvio.getLooper());
        this.contexto = contexto;
        this.ouvinte = ouvinte;
        this.nome = nomeValido(nome);
        preferencias = contexto.getSharedPreferences("controle_bluetooth", Context.MODE_PRIVATE);
    }

    /** Sem caracteres de controle nem espaços repetidos, até 50 caracteres; vazio vira "Controle NordTool". */
    static String nomeValido(String nome) {
        String n = nome == null ? "" : nome.replaceAll("\\p{Cntrl}", " ").replaceAll("\\s+", " ").trim();
        if (n.length() > 50) n = n.substring(0, 50).trim();
        return n.isEmpty() ? "Controle NordTool" : n;
    }

    BluetoothAdapter adaptador() {
        if (adaptador == null) {
            BluetoothManager gerente = contexto.getSystemService(BluetoothManager.class);
            adaptador = gerente == null ? null : gerente.getAdapter();
        }
        return adaptador;
    }

    /** Pede o perfil HID Device. Falso quando o celular não o oferece (alguns fabricantes desligam). */
    boolean iniciar() {
        BluetoothAdapter a = adaptador();
        return a != null && a.getProfileProxy(contexto, servico, BluetoothProfile.HID_DEVICE);
    }

    boolean perfilPronto() {
        return hid != null;
    }

    boolean conectado() {
        return host != null;
    }

    List<BluetoothDevice> pareados() {
        List<BluetoothDevice> lista = new ArrayList<>();
        BluetoothAdapter a = adaptador();
        if (a != null && a.getBondedDevices() != null) lista.addAll(a.getBondedDevices());
        return lista;
    }

    void conectar(BluetoothDevice aparelho) {
        if (hid == null || !registrado) return;
        ouvinte.estado("Conectando a " + nome(aparelho) + "…", false);
        if (!hid.connect(aparelho)) ouvinte.estado("Não deu para conectar a " + nome(aparelho) + ". Confira se o Bluetooth do PC está ligado.", false);
    }

    /** Guarda o estado novo do controle; a linha de envio manda o mais recente, no ritmo de {@link #INTERVALO_MS}. */
    void enviar(byte[] relatorio) {
        synchronized (trava) {
            fila.receber(relatorio);
            agendar();
        }
    }

    /** Chamado apenas com a trava. O primeiro report neutro não é substituído por um movimento novo. */
    private void agendar() {
        if (agendado || !fila.temPendente()) return;
        agendado = true;
        long espera = Math.max(0, ultimoEnvio + INTERVALO_MS - SystemClock.uptimeMillis());
        long daSessao = geracao;
        envio.postDelayed(() -> despachar(daSessao), espera);
    }

    private void despachar(long daSessao) {
        synchronized (trava) {
            if (daSessao != geracao) return;
            agendado = false;
            BluetoothHidDevice h = hid;
            BluetoothDevice d = host;
            byte[] r = fila.proximo();
            if (r == null || h == null || d == null) return;
            if (h.sendReport(d, Gamepad.ID, r)) {
                fila.confirmar(r);
                ultimoEnvio = SystemClock.uptimeMillis();
                agendar();
            }
            // Falha do transporte: não entra em loop. O próximo toque ou GET_REPORT recomeça neutro.
        }
    }

    private void trocarHost(BluetoothDevice aparelho) {
        synchronized (trava) {
            geracao++;
            envio.removeCallbacksAndMessages(null);
            agendado = false;
            host = aparelho;
            fila.trocarConexao(aparelho != null);
            ultimoEnvio = 0;
            agendar();
        }
    }

    void encerrar() {
        BluetoothDevice anterior = host;
        trocarHost(null);
        linhaEnvio.quitSafely();
        BluetoothHidDevice h = hid;
        hid = null;
        if (h == null) return;
        if (anterior != null) h.disconnect(anterior);
        h.unregisterApp();
        BluetoothAdapter a = adaptador();
        if (a != null) a.closeProfileProxy(BluetoothProfile.HID_DEVICE, h);
        host = null;
    }

    private final BluetoothProfile.ServiceListener servico = new BluetoothProfile.ServiceListener() {
        @Override
        public void onServiceConnected(int perfil, BluetoothProfile proxy) {
            hid = (BluetoothHidDevice) proxy;
            BluetoothHidDeviceAppSdpSettings sdp = new BluetoothHidDeviceAppSdpSettings(nome,
                    "Gamepad do NordTool", "NordTool", BluetoothHidDevice.SUBCLASS2_GAMEPAD, Gamepad.DESCRITOR);
            // v4: pede ao PC um canal de baixa latência (11,25 ms, o intervalo usual de controles Bluetooth). Se o
            // celular recusar o pedido, registra sem ele, como na v1.
            BluetoothHidDeviceAppQosSettings qos = new BluetoothHidDeviceAppQosSettings(
                    BluetoothHidDeviceAppQosSettings.SERVICE_BEST_EFFORT, 800, 9, 0, 11250, BluetoothHidDeviceAppQosSettings.MAX);
            if (!hid.registerApp(sdp, null, qos, contexto.getMainExecutor(), retorno)
                    && !hid.registerApp(sdp, null, null, contexto.getMainExecutor(), retorno)) {
                ouvinte.estado("Este celular não deixou o NordTool virar controle Bluetooth.", false);
            }
        }

        @Override
        public void onServiceDisconnected(int perfil) {
            hid = null;
            trocarHost(null);
            registrado = false;
            ouvinte.estado("O Bluetooth do celular parou. Feche e abra o controle de novo.", false);
        }
    };

    private final BluetoothHidDevice.Callback retorno = new BluetoothHidDevice.Callback() {
        @Override
        public void onAppStatusChanged(BluetoothDevice plugado, boolean registrou) {
            registrado = registrou;
            if (!registrou) {
                trocarHost(null);
                ouvinte.estado("O controle saiu do Bluetooth. Feche e abra de novo.", false);
                return;
            }
            BluetoothDevice alvo = plugado != null ? plugado : ultimoHost();
            if (alvo != null) conectar(alvo);
            else ouvinte.estado("Pronto. Toque em Parear e adicione este celular no Bluetooth do PC.", false);
        }

        @Override
        public void onConnectionStateChanged(BluetoothDevice aparelho, int estado) {
            if (estado == BluetoothProfile.STATE_CONNECTED) {
                trocarHost(aparelho);
                preferencias.edit().putString("host", aparelho.getAddress()).apply();
                ouvinte.estado("Conectado a " + nome(aparelho), true);
            } else if (estado == BluetoothProfile.STATE_DISCONNECTED && (host == null || host.equals(aparelho))) {
                trocarHost(null);
                ouvinte.estado("Desconectado. Toque em Conectar para voltar ao PC.", false);
            }
        }

        @Override
        public void onGetReport(BluetoothDevice aparelho, byte tipo, byte id, int tamanho) {
            BluetoothHidDevice h = hid;
            if (h == null) return;
            if (id == Gamepad.ID || id == 0) {
                synchronized (trava) {
                    if (aparelho.equals(host)) h.replyReport(aparelho, tipo, (byte) Gamepad.ID, fila.ultimoOuNeutro());
                    else h.replyReport(aparelho, tipo, (byte) Gamepad.ID, new Gamepad().relatorio());
                }
            } else h.reportError(aparelho, BluetoothHidDevice.ERROR_RSP_INVALID_RPT_ID);
        }
    };

    private BluetoothDevice ultimoHost() {
        String endereco = preferencias.getString("host", null);
        if (endereco == null) return null;
        for (BluetoothDevice d : pareados()) if (endereco.equals(d.getAddress())) return d;
        return null;
    }

    static String nome(BluetoothDevice aparelho) {
        String n = aparelho.getName();
        return n == null || n.isEmpty() ? aparelho.getAddress() : n;
    }
}
