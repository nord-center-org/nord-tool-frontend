package br.com.nordtool.app.controle;

import android.app.Activity;
import android.app.AlertDialog;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.util.List;

/**
 * Nord Games → "Controle Bluetooth do PC": o celular vira um gamepad Bluetooth do computador (Android 9+).
 * Esta tela segura a conexão enquanto está aberta; fechar desconecta o controle. "Editar" muda o lugar, o tamanho,
 * a cor e a transparência dos botões.
 */
public class GamepadActivity extends Activity implements ControleBluetooth.Ouvinte {

    /** Nome com que o PC vê o controle; sem ele, "Controle NordTool". */
    public static final String EXTRA_NOME = "nome";
    private static final int PEDIDO_PERMISSAO = 1, PEDIDO_LIGAR = 2, PEDIDO_VISIVEL = 3;
    private static final String[] PERMISSOES = {"android.permission.BLUETOOTH_CONNECT", "android.permission.BLUETOOTH_ADVERTISE"};

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Gamepad gamepad = new Gamepad();
    private ControleBluetooth bluetooth;
    private TextView status, dica;
    private PainelGamepad painel;
    private LinearLayout barra, barraEdicao;

    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        FrameLayout raiz = new FrameLayout(this);
        painel = new PainelGamepad(this, gamepad, () -> { if (bluetooth != null) bluetooth.enviar(gamepad.relatorio()); });
        painel.aoEscolher(this::atualizarDica);
        raiz.addView(painel);
        status = new TextView(this);
        barra = barra(status);
        barra.addView(botao("Parear", v -> ficarVisivel()));
        barra.addView(botao("Conectar", v -> escolherPc()));
        barra.addView(botao("Editar", v -> editar(true)));
        barra.addView(botao("Ajuda", v -> ajuda()));
        barra.addView(botao("Sair", v -> finish()));
        dica = new TextView(this);
        barraEdicao = barra(dica);
        barraEdicao.setBackgroundColor(Color.argb(230, 15, 23, 42));
        barraEdicao.addView(botao("Menor", v -> painel.redimensionar(0.87f)));
        barraEdicao.addView(botao("Maior", v -> painel.redimensionar(1.15f)));
        barraEdicao.addView(botao("Cor", v -> escolherCor()));
        barraEdicao.addView(botao("Transparência", v -> dica.setText("Transparência: " + painel.trocarOpacidade() + "% visível.")));
        barraEdicao.addView(botao("Padrão", v -> painel.restaurar()));
        barraEdicao.addView(botao("Cancelar", v -> { painel.carregar(); editar(false); }));
        barraEdicao.addView(botao("Salvar", v -> { painel.salvar(); editar(false); }));
        barraEdicao.setVisibility(View.GONE);
        FrameLayout.LayoutParams topo = new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.TOP);
        raiz.addView(barra, topo);
        raiz.addView(barraEdicao, new FrameLayout.LayoutParams(topo));
        setContentView(raiz);
        esconderBarras(raiz);

        if (Build.VERSION.SDK_INT < 28) {
            estado("O controle Bluetooth precisa do Android 9 ou mais novo.", false);
            return;
        }
        bluetooth = new ControleBluetooth(this, this, getIntent().getStringExtra(EXTRA_NOME));
        if (faltaPermissao()) requestPermissions(PERMISSOES, PEDIDO_PERMISSAO);
        else ligar();
    }

    private LinearLayout barra(TextView texto) {
        LinearLayout l = new LinearLayout(this);
        l.setGravity(Gravity.CENTER_VERTICAL);
        texto.setTextColor(Color.WHITE);
        texto.setPadding(24, 0, 16, 0);
        l.addView(texto, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        return l;
    }

    private Button botao(String texto, View.OnClickListener acao) {
        Button b = new Button(this);
        b.setText(texto);
        b.setAllCaps(false);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setOnClickListener(acao);
        return b;
    }

    /** No modo de edição os toques não vão para o PC. */
    private void editar(boolean sim) {
        painel.editar(sim);
        barra.setVisibility(sim ? View.GONE : View.VISIBLE);
        barraEdicao.setVisibility(sim ? View.VISIBLE : View.GONE);
    }

    private void atualizarDica() {
        String nome = painel.escolhida();
        dica.setText(nome == null ? "Toque num botão para escolher. Sem escolha, Menor, Maior e Cor valem para todos."
                : nome + ": arraste para mover, pince ou use Menor e Maior.");
    }

    private void escolherCor() {
        String nome = painel.escolhida();
        new AlertDialog.Builder(this).setTitle(nome == null ? "Cor de todos os botões" : "Cor de " + nome)
                .setItems(PainelGamepad.NOMES_CORES, (d, i) -> painel.pintar(PainelGamepad.CORES[i])).show();
    }

    @Override
    public void onBackPressed() {
        if (painel != null && painel.editando()) {
            painel.carregar();
            editar(false);
        } else {
            super.onBackPressed();
        }
    }

    private void esconderBarras(View v) {
        v.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    private boolean faltaPermissao() {
        if (Build.VERSION.SDK_INT < 31) return false;
        for (String p : PERMISSOES) if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) return true;
        return false;
    }

    @Override
    public void onRequestPermissionsResult(int pedido, String[] permissoes, int[] resultados) {
        if (pedido != PEDIDO_PERMISSAO) return;
        if (faltaPermissao()) estado("Sem a permissão \"Dispositivos por perto\", o controle não conecta. Libere nas configurações do app.", false);
        else ligar();
    }

    /** Liga o Bluetooth (pede à pessoa) e o perfil de controle. */
    private void ligar() {
        BluetoothAdapter adaptador = bluetooth.adaptador();
        if (adaptador == null) {
            estado("Este celular não tem Bluetooth.", false);
            return;
        }
        if (!adaptador.isEnabled()) {
            estado("Ligue o Bluetooth para usar o controle.", false);
            startActivityForResult(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), PEDIDO_LIGAR);
            return;
        }
        estado("Preparando o controle…", false);
        if (!bluetooth.iniciar()) {
            semPerfil();
            return;
        }
        handler.postDelayed(() -> { if (bluetooth != null && !bluetooth.perfilPronto()) semPerfil(); }, 5000);
    }

    private void semPerfil() {
        estado("Este celular não oferece o modo controle Bluetooth (perfil HID). Alguns fabricantes desligam esse recurso.", false);
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        if (pedido == PEDIDO_LIGAR) {
            if (resultado == RESULT_OK) ligar();
            else estado("O Bluetooth continua desligado. Ligue para usar o controle.", false);
        } else if (pedido == PEDIDO_VISIVEL && resultado != RESULT_CANCELED) {
            estado("Visível por 2 minutos. No PC: Bluetooth > Adicionar dispositivo > escolha este celular.", false);
        }
    }

    private void ficarVisivel() {
        if (bluetooth == null || !bluetooth.perfilPronto()) return;
        startActivityForResult(new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE)
                .putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 120), PEDIDO_VISIVEL);
    }

    private void escolherPc() {
        if (bluetooth == null || !bluetooth.perfilPronto()) return;
        List<BluetoothDevice> pareados = bluetooth.pareados();
        if (pareados.isEmpty()) {
            estado("Nenhum aparelho pareado ainda. Toque em Parear primeiro.", false);
            return;
        }
        String[] nomes = new String[pareados.size()];
        for (int i = 0; i < nomes.length; i++) nomes[i] = ControleBluetooth.nome(pareados.get(i));
        new AlertDialog.Builder(this).setTitle("Conectar ao computador")
                .setItems(nomes, (d, i) -> bluetooth.conectar(pareados.get(i))).show();
    }

    private void ajuda() {
        new AlertDialog.Builder(this).setTitle("Como usar")
                .setMessage("1. Deixe esta tela aberta e toque em Parear.\n"
                        + "2. No PC: Configurações > Bluetooth > Adicionar dispositivo > Bluetooth, e escolha este celular.\n"
                        + "3. Se o celular já estava pareado com o PC antes, remova-o no PC e pareie de novo com esta tela aberta.\n"
                        + "4. Na Steam (uma vez só): Configurações > Controle > ative \"Suporte a configuração de controle genérico\". "
                        + "Escolha o controle > Definir layout, e aperte cada botão e mova cada analógico quando a Steam pedir "
                        + "(o analógico direito é a câmera; LT e RT entram como botões). A Steam não reconhece sozinha porque o Android não deixa o celular "
                        + "se apresentar como um controle de marca.\n"
                        + "5. Em Editar, mude o lugar, o tamanho, a cor e a transparência dos botões e toque em Salvar.\n"
                        + "Da próxima vez, é só abrir esta tela: ela volta para o último PC sozinha (ou toque em Conectar).")
                .setPositiveButton("Entendi", null).show();
    }

    @Override
    public void estado(String texto, boolean conectado) {
        runOnUiThread(() -> {
            if (painel != null) painel.soltarTudo();
            status.setText(texto);
            status.setTextColor(conectado ? Color.rgb(34, 211, 238) : Color.WHITE);
        });
    }

    @Override
    protected void onPause() {
        if (painel != null) painel.soltarTudo();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (bluetooth != null) bluetooth.encerrar();
        bluetooth = null;
        super.onDestroy();
    }
}
