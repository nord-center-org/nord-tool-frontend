package br.com.nordtool.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.PowerManager;
import android.provider.Settings;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.PermissionRequest;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.View;
import android.view.WindowManager;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.LinearLayout;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/**
 * App Android do NordTool: abre o NordTool publicado numa WebView, com envio de arquivos,
 * downloads (inclusive os gerados no navegador, como PDF e planilhas) e o botão voltar.
 * Desde a versão 2: a sessão não cai (o aparelho renova a sessão sem pedir a senha) e um serviço em segundo
 * plano mostra os avisos do NordTool nas notificações do celular.
 */
public class MainActivity extends Activity {

    private static final int PEDIDO_ARQUIVO = 1;
    private static final int PEDIDO_NOTIFICACOES = 2;
    private static final int PEDIDO_CAMERA = 3;
    /** App 11.0: permissões da câmera em segundo plano, antes de ligar o serviço. */
    private static final int PEDIDO_CAMERA_SERVICO = 4;
    private static final int PEDIDO_DOWNLOAD_GALERIA = 5;
    /** App 0.0.0.1: campo de foto da página com {@code capture} (ex.: "Tirar foto" do relatório fotográfico) abre a câmera. */
    private static final int PEDIDO_FOTO_CAMERA = 6;
    private static final int PEDIDO_PERMISSAO_FOTO = 7;
    private static final String WRITE_DOWNLOAD_GALERIA = android.Manifest.permission.WRITE_EXTERNAL_STORAGE;
    /** Manipulado somente na thread da interface. */
    private boolean pedindoPermissaoDownloadGaleria;
    /** Câmera em segundo plano esperando a permissão (câmera/microfone ou "Aparecer sobre outros apps"). */
    private String[] cameraPendente;
    /** Pedido de câmera/microfone da página (Drumcam ao vivo) esperando a permissão do Android. */
    private PermissionRequest pedidoDaPagina;

    /**
     * Os downloads do NordTool são gerados no navegador (URLs blob:), que o DownloadManager não alcança.
     * Este script intercepta esses cliques, lê o conteúdo e entrega à ponte em pedaços de 1 MB
     * ({@link Ponte#inicioArquivo}), para vídeos grandes não estourarem a memória (antes ia tudo de uma vez em {@link Ponte#salvar}).
     */
    private static final String SCRIPT_DOWNLOADS = "(function(){"
            + "if(window.__nordAndroid)return;window.__nordAndroid=true;"
            + "function pedaco(b){return new Promise(function(ok,erro){var l=new FileReader();"
            + "l.onloadend=function(){var t=String(l.result||'');var v=t.indexOf(',');v<0?erro():ok(t.substring(v+1));};"
            + "l.onerror=erro;l.readAsDataURL(b);});}"
            + "function emPartes(b,nome){var id=NordAndroid.inicioArquivo(nome||'arquivo',b.type||'');if(!id)return Promise.reject();"
            + "var T=1048575,i=0;function prox(){if(i>=b.size){NordAndroid.fimArquivo(id);return;}"
            + "var p=b.slice(i,i+T);i+=T;return pedaco(p).then(function(x){if(!NordAndroid.parteArquivo(id,x))throw 0;return prox();});}"
            + "return Promise.resolve().then(prox).catch(function(e){NordAndroid.cancelarArquivo(id);throw e;});}"
            + "function enviar(url,nome){fetch(url).then(function(r){return r.blob();}).then(function(b){"
            + "if(NordAndroid.inicioArquivo)return emPartes(b,nome);"
            + "var l=new FileReader();l.onloadend=function(){NordAndroid.salvar(String(l.result),nome||'arquivo');};"
            + "l.readAsDataURL(b);}).catch(function(){NordAndroid.falhou();});}"
            + "function trata(a){var h=a&&a.href||'';if(a&&a.hasAttribute&&a.hasAttribute('download')"
            + "&&(h.indexOf('blob:')===0||h.indexOf('data:')===0)){enviar(h,a.getAttribute('download'));return true;}return false;}"
            + "var clique=HTMLAnchorElement.prototype.click;"
            + "HTMLAnchorElement.prototype.click=function(){if(!trata(this))return clique.apply(this,arguments);};"
            + "document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a'):null;"
            + "if(a&&trata(a)){e.preventDefault();e.stopPropagation();}},true);"
            + "})();";

    private WebView webView;
    private final java.util.Map<String, CopiaGaleria> copiasDaGaleria = new java.util.HashMap<>();

    private void cancelarCopiasDaGaleria() {
        synchronized (copiasDaGaleria) {
            for (CopiaGaleria copia : copiasDaGaleria.values()) copia.cancelar();
            copiasDaGaleria.clear();
        }
    }
    /** A tela aberta agora: a ponte da página guardada fala sempre com ela (a tela de quando a página abriu pode ter fechado). */
    private static volatile MainActivity atual;
    private ValueCallback<Uri[]> retornoArquivo;
    /** Onde a câmera está salvando a foto pedida pela página. */
    private Uri fotoDaCamera;
    /** Escolha de arquivo (galeria) usada se a câmera não abrir ou a permissão for negada. */
    private Intent escolhaPendente;
    private String hostDoApp;
    /** Página aberta no momento: a ponte da sessão só responde com o NordTool aberto (nunca outro site). */
    private volatile String hostAtual;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        hostDoApp = Uri.parse(BuildConfig.ENDERECO).getHost();

        atual = this;
        webView = new WebView(this);
        setContentView(montarTela(webView));

        WebSettings ajustes = webView.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true);
        ajustes.setDatabaseEnabled(true);
        ajustes.setMediaPlaybackRequiresUserGesture(false);
        ajustes.setAllowFileAccess(false);
        ajustes.setUserAgentString(ajustes.getUserAgentString() + " NordToolAndroid/" + BuildConfig.VERSION_NAME);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
        webView.addJavascriptInterface(new Ponte(), "NordAndroid");
        webView.setWebViewClient(new Navegacao());
        webView.setWebChromeClient(new Janela());
        webView.setDownloadListener((url, agente, disposicao, tipo, tamanho) -> baixar(url, agente, disposicao, tipo));

        ServicoSegundoPlano.criarCanais(this);
        String destino = enderecoDoAviso(getIntent());
        if (destino != null) {
            webView.loadUrl(destino);
        } else if (estado != null) {
            webView.restoreState(estado);
        } else {
            webView.loadUrl(BuildConfig.ENDERECO);
        }
        if (new Armazenamento(this).temAparelho()) {
            pedirPermissaoDeNotificacao();
            ServicoSegundoPlano.iniciar(this);
        }
        Atualizador.verificar(this, true);
    }

    @Override
    protected void onDestroy() {
        cancelarCopiasDaGaleria();
        if (atual == this) atual = null;
        super.onDestroy();
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Voltou para o app (inclusive depois de liberar "Instalar apps desconhecidos"): confere de novo.
        Atualizador.verificar(this, false);
        // Voltou da tela "Aparecer sobre outros apps": liga a câmera (com ou sem a permissão).
        if (cameraPendente != null && !aguardandoPermissaoDeCamera) {
            String[] c = cameraPendente;
            cameraPendente = null;
            ligarCameraAgora(c[0], c[1]);
        }
    }

    private boolean aguardandoPermissaoDeCamera;

    /**
     * App 11.0, "Ser câmera": confere câmera e microfone, sugere "Aparecer sobre outros apps" (para a câmera seguir
     * firme com o app fechado) e liga o {@link ServicoAoVivo}.
     */
    private void pedirCameraEmSegundoPlano(String nome, String sessao) {
        java.util.List<String> faltam = new java.util.ArrayList<>();
        if (!permitido("android.permission.CAMERA")) faltam.add("android.permission.CAMERA");
        if (!permitido("android.permission.RECORD_AUDIO")) faltam.add("android.permission.RECORD_AUDIO");
        if (Build.VERSION.SDK_INT >= 33 && !permitido("android.permission.POST_NOTIFICATIONS")) faltam.add("android.permission.POST_NOTIFICATIONS");
        cameraPendente = new String[]{nome, sessao};
        if (!faltam.isEmpty() && Build.VERSION.SDK_INT >= 23) {
            aguardandoPermissaoDeCamera = true;
            requestPermissions(faltam.toArray(new String[0]), PEDIDO_CAMERA_SERVICO);
            return;
        }
        seguirParaSobreposicao();
    }

    private void seguirParaSobreposicao() {
        if (cameraPendente == null) return;
        if (ServicoAoVivo.podeSobrepor(this)) {
            String[] c = cameraPendente;
            cameraPendente = null;
            ligarCameraAgora(c[0], c[1]);
            return;
        }
        new android.app.AlertDialog.Builder(this)
                .setTitle("Câmera com o app fechado")
                .setMessage("Para a câmera continuar no ar mesmo com o NordTool fechado, permita \"Aparecer sobre outros apps\" "
                        + "para o NordTool na próxima tela e volte para o app. Nada aparece na sua tela: é só para o Android não "
                        + "desligar a câmera.")
                .setPositiveButton("Permitir", (d, w) -> {
                    try {
                        startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())));
                    } catch (RuntimeException e) {
                        String[] c = cameraPendente;
                        cameraPendente = null;
                        if (c != null) ligarCameraAgora(c[0], c[1]);
                    }
                })
                .setNegativeButton("Agora não", (d, w) -> {
                    String[] c = cameraPendente;
                    cameraPendente = null;
                    if (c != null) ligarCameraAgora(c[0], c[1]);
                })
                .setCancelable(false)
                .show();
    }

    private void ligarCameraAgora(String nome, String sessao) {
        if (!permitido("android.permission.CAMERA")) {
            avisar("Sem permissão para a câmera: libere a câmera para o NordTool nas configurações do celular.");
            avisarPagina();
            return;
        }
        if (!ServicoAoVivo.ligar(this, nome, sessao)) avisar("O Android não deixou ligar a câmera agora. Tente de novo.");
        avisarPagina();
    }

    /** Conta para a página que a câmera mudou (ela atualiza o painel na hora). */
    private void avisarPagina() {
        if (webView != null) webView.evaluateJavascript("window.dispatchEvent(new Event('nord-camera-servico'))", null);
    }

    @Override
    protected void onNewIntent(Intent intencao) {
        super.onNewIntent(intencao);
        String destino = enderecoDoAviso(intencao);
        if (destino != null) webView.loadUrl(destino);
    }

    /** Tocou num aviso: abre a tela dele (só caminhos do próprio NordTool). */
    private static String enderecoDoAviso(Intent intencao) {
        String url = intencao == null ? null : intencao.getStringExtra(ServicoSegundoPlano.EXTRA_URL);
        if (url == null || !url.startsWith("/") || url.startsWith("//")) return null;
        return BuildConfig.ENDERECO.replaceAll("/+$", "") + url;
    }

    private void pedirPermissaoDeNotificacao() {
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, PEDIDO_NOTIFICACOES);
        }
    }

    /** Uma vez: pede para o Android não pausar o app para economizar bateria (senão os avisos atrasam). */
    @SuppressLint("BatteryLife")
    private void pedirParaNaoPausar() {
        Armazenamento dados = new Armazenamento(this);
        if (dados.pediuBateria()) return;
        dados.pediuBateria(true);
        try {
            PowerManager energia = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (energia != null && !energia.isIgnoringBatteryOptimizations(getPackageName())) {
                startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName())));
            }
        } catch (RuntimeException ignorado) {
            // alguns fabricantes não têm a tela: o serviço segue funcionando
        }
    }

    /**
     * No Android 15 o app ocupa a tela inteira (até atrás da barra de horário e da barra de navegação). A página fica
     * entre as barras: em cima uma faixa azul do tamanho da barra de horário (ícones claros), embaixo o espaço da
     * navegação e do teclado. Nos Androids anteriores as barras já ficam fora e nada muda.
     */
    private View montarTela(WebView pagina) {
        LinearLayout raiz = new LinearLayout(this);
        raiz.setOrientation(LinearLayout.VERTICAL);
        raiz.setBackgroundColor(0xFFF8FAFC);
        View faixa = new View(this);
        faixa.setBackgroundColor(0xFF1E40AF);
        raiz.addView(faixa, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0));
        raiz.addView(pagina, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
        if (Build.VERSION.SDK_INT >= 35) {
            raiz.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets barras = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets teclado = insets.getInsets(WindowInsets.Type.ime());
                LinearLayout.LayoutParams alto = (LinearLayout.LayoutParams) faixa.getLayoutParams();
                if (alto.height != barras.top) {
                    alto.height = barras.top;
                    faixa.setLayoutParams(alto);
                }
                v.setPadding(barras.left, 0, barras.right, Math.max(barras.bottom, teclado.bottom));
                return WindowInsets.CONSUMED;
            });
            raiz.post(() -> {
                WindowInsetsController controle = getWindow().getInsetsController();
                if (controle != null) {
                    // ícones claros na faixa azul de cima, escuros na navegação clara de baixo
                    controle.setSystemBarsAppearance(WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                            WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
                }
            });
        }
        return raiz;
    }

    @Override
    protected void onSaveInstanceState(Bundle estado) {
        super.onSaveInstanceState(estado);
        webView.saveState(estado);
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        if (pedido == PEDIDO_ARQUIVO && retornoArquivo != null) {
            retornoArquivo.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultado, dados));
            retornoArquivo = null;
            return;
        }
        if (pedido == PEDIDO_FOTO_CAMERA) {
            Uri foto = fotoDaCamera;
            fotoDaCamera = null;
            if (retornoArquivo != null) {
                // A câmera devolve OK sem dados quando salva no EXTRA_OUTPUT; confere se a foto foi mesmo gravada.
                boolean tirou = resultado == RESULT_OK && foto != null && ProvedorFotos.tamanho(this, foto) > 0;
                retornoArquivo.onReceiveValue(tirou ? new Uri[]{foto} : null);
                retornoArquivo = null;
            }
            return;
        }
        super.onActivityResult(pedido, resultado, dados);
    }

    private void baixar(String url, String agente, String disposicao, String tipo) {
        if (url.startsWith("blob:") || url.startsWith("data:")) {
            return; // tratado pelo SCRIPT_DOWNLOADS
        }
        try {
            String nome = URLUtil.guessFileName(url, disposicao, tipo);
            DownloadManager.Request pedido = new DownloadManager.Request(Uri.parse(url));
            pedido.setMimeType(tipo);
            pedido.addRequestHeader("User-Agent", agente);
            String cookies = CookieManager.getInstance().getCookie(url);
            if (cookies != null) pedido.addRequestHeader("Cookie", cookies);
            pedido.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            pedido.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, nome);
            DownloadManager gerenciador = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            gerenciador.enqueue(pedido);
            avisar("Baixando " + nome);
        } catch (RuntimeException erro) {
            abrirFora(Uri.parse(url));
        }
    }

    private void abrirFora(Uri endereco) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, endereco));
        } catch (ActivityNotFoundException erro) {
            avisar("Nenhum app consegue abrir este link.");
        }
    }

    private void avisar(String texto) {
        runOnUiThread(() -> Toast.makeText(this, texto, Toast.LENGTH_LONG).show());
    }

    /** Salva na pasta Downloads um arquivo recebido como data URL. */
    private void salvarNosDownloads(String dataUrl, String nome) throws IOException {
        int virgula = dataUrl.indexOf(',');
        if (!dataUrl.startsWith("data:") || virgula < 0) throw new IOException("conteúdo inválido");
        String cabecalho = dataUrl.substring(5, virgula);
        String tipo = cabecalho.contains(";") ? cabecalho.substring(0, cabecalho.indexOf(';')) : cabecalho;
        if (tipo.isEmpty()) tipo = "application/octet-stream";
        byte[] bytes = cabecalho.endsWith(";base64")
                ? Base64.decode(dataUrl.substring(virgula + 1), Base64.DEFAULT)
                : Uri.decode(dataUrl.substring(virgula + 1)).getBytes("UTF-8");
        String arquivo = nomeSeguro(nome, tipo);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues valores = new ContentValues();
            valores.put(MediaStore.Downloads.DISPLAY_NAME, arquivo);
            valores.put(MediaStore.Downloads.MIME_TYPE, tipo);
            valores.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri destino = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, valores);
            if (destino == null) throw new IOException("sem acesso aos Downloads");
            try (OutputStream saida = getContentResolver().openOutputStream(destino)) {
                if (saida == null) throw new IOException("sem acesso aos Downloads");
                saida.write(bytes);
            }
            valores.clear();
            valores.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(destino, valores, null, null);
        } else {
            File pasta = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
            if (!pasta.exists() && !pasta.mkdirs()) throw new IOException("sem acesso aos Downloads");
            try (FileOutputStream saida = new FileOutputStream(new File(pasta, arquivo))) {
                saida.write(bytes);
            }
        }
        avisar("Salvo em Downloads: " + arquivo);
    }

    /** Arquivo chegando em pedaços: guardado no cache até o último pedaço, depois copiado para Downloads. */
    private static final class Recebendo {
        final File temp;
        final FileOutputStream saida;
        final String nome;
        final String tipo;

        Recebendo(File temp, String nome, String tipo) throws IOException {
            this.temp = temp;
            this.saida = new FileOutputStream(temp);
            this.nome = nome;
            this.tipo = tipo;
        }

        void descartar() {
            try { saida.close(); } catch (IOException ignorado) { /* já fechado */ }
            //noinspection ResultOfMethodCallIgnored
            temp.delete();
        }
    }

    private static final java.util.Map<String, Recebendo> recebendo = new java.util.concurrent.ConcurrentHashMap<>();

    /** Copia para Downloads um arquivo já gravado no cache. */
    private void copiarParaDownloads(File origem, String nome, String tipo) throws IOException {
        if (tipo == null || tipo.isEmpty()) tipo = "application/octet-stream";
        String arquivo = nomeSeguro(nome, tipo);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues valores = new ContentValues();
            valores.put(MediaStore.Downloads.DISPLAY_NAME, arquivo);
            valores.put(MediaStore.Downloads.MIME_TYPE, tipo);
            valores.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri destino = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, valores);
            if (destino == null) throw new IOException("sem acesso aos Downloads");
            try (OutputStream saida = getContentResolver().openOutputStream(destino);
                 java.io.InputStream entrada = new java.io.FileInputStream(origem)) {
                if (saida == null) throw new IOException("sem acesso aos Downloads");
                copiar(entrada, saida);
            } catch (IOException erro) {
                getContentResolver().delete(destino, null, null);
                throw erro;
            }
            valores.clear();
            valores.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(destino, valores, null, null);
        } else {
            File pasta = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
            if (!pasta.exists() && !pasta.mkdirs()) throw new IOException("sem acesso aos Downloads");
            try (FileOutputStream saida = new FileOutputStream(new File(pasta, arquivo));
                 java.io.InputStream entrada = new java.io.FileInputStream(origem)) {
                copiar(entrada, saida);
            }
        }
        avisar("Salvo em Downloads: " + arquivo);
    }

    private static void copiar(java.io.InputStream entrada, OutputStream saida) throws IOException {
        byte[] buffer = new byte[64 * 1024];
        int lidos;
        while ((lidos = entrada.read(buffer)) > 0) saida.write(buffer, 0, lidos);
    }

    private static String nomeSeguro(String nome, String tipo) {
        String limpo = nome == null ? "" : nome.replaceAll("[\\\\/:*?\"<>|]", "_").trim();
        if (limpo.isEmpty()) limpo = "arquivo";
        if (!limpo.contains(".")) {
            String extensao = MimeTypeMap.getSingleton().getExtensionFromMimeType(tipo);
            if (extensao != null) limpo += "." + extensao;
        }
        return limpo;
    }

    private boolean noNordTool() {
        return hostDoApp != null && hostDoApp.equalsIgnoreCase(hostAtual);
    }

    /** Ponte chamada pela página: downloads (SCRIPT_DOWNLOADS) e, desde a v2, a sessão pelo aparelho. */
    private final class Ponte {
        /** A tela aberta agora (a página da câmera ao vivo pode ter passado para outra tela do app). */
        private MainActivity tela() {
            MainActivity a = atual;
            return a != null ? a : MainActivity.this;
        }

        /** Depois de entrar com a senha: guarda o token do aparelho e liga o segundo plano. */
        @JavascriptInterface
        public void registrar(String token, String api) {
            if (!tela().noNordTool() || token == null || token.isEmpty() || api == null || !api.startsWith("https://")) return;
            Armazenamento dados = new Armazenamento(tela());
            String anterior = dados.token();
            String apiAnterior = dados.api();
            dados.guardar(token, api.replaceAll("/+$", ""));
            if (anterior != null && apiAnterior != null && !anterior.equals(token)) {
                new Thread(() -> Api.sair(apiAnterior, anterior), "nordtool-sair").start();
            }
            tela().runOnUiThread(() -> {
                tela().pedirPermissaoDeNotificacao();
                ServicoSegundoPlano.iniciar(tela());
                tela().pedirParaNaoPausar();
            });
        }

        @JavascriptInterface
        public boolean temAparelho() {
            return tela().noNordTool() && new Armazenamento(tela()).temAparelho();
        }

        /** Sessão nova pelo token do aparelho; responde em window.__nordAndroidSessao(id, json ou ""). */
        @JavascriptInterface
        public void pedirSessao(String id) {
            if (!tela().noNordTool()) return;
            Armazenamento dados = new Armazenamento(tela());
            String api = dados.api();
            String token = dados.token();
            new Thread(() -> {
                String resposta = "";
                if (api != null && token != null) {
                    try {
                        resposta = Api.entrar(api, token).toString();
                    } catch (Api.Desconectado e) {
                        dados.esquecer();
                        tela().runOnUiThread(() -> ServicoSegundoPlano.parar(tela()));
                    } catch (java.io.IOException | RuntimeException e) {
                        resposta = "";
                    }
                }
                String js = "window.__nordAndroidSessao && window.__nordAndroidSessao(" + JSONObject.quote(id) + "," + JSONObject.quote(resposta) + ")";
                tela().runOnUiThread(() -> tela().webView.evaluateJavascript(js, null));
            }, "nordtool-sessao").start();
        }

        /** Saiu da conta: desconecta o aparelho e para o segundo plano. */
        @JavascriptInterface
        public void sair() {
            if (!tela().noNordTool()) return;
            Armazenamento dados = new Armazenamento(tela());
            String api = dados.api();
            String token = dados.token();
            dados.esquecer();
            tela().runOnUiThread(() -> ServicoSegundoPlano.parar(tela()));
            if (api != null && token != null) new Thread(() -> Api.sair(api, token), "nordtool-sair").start();
        }

        /** Galeria: grava direto no destino em partes, sem segunda cópia no cache. */
        @JavascriptInterface
        public String iniciarCopiaGaleria(String nome, String tipo, long total) {
            synchronized (copiasDaGaleria) {
                if (!noNordTool() || !copiasDaGaleria.isEmpty() || total <= 0) return "";
                if (Build.VERSION.SDK_INT < 29 && !permitido(WRITE_DOWNLOAD_GALERIA)) {
                    runOnUiThread(() -> {
                        if (!noNordTool() || isFinishing() || isDestroyed() || pedindoPermissaoDownloadGaleria
                                || permitido(WRITE_DOWNLOAD_GALERIA)) return;
                        pedindoPermissaoDownloadGaleria = true;
                        try {
                            requestPermissions(new String[]{WRITE_DOWNLOAD_GALERIA}, PEDIDO_DOWNLOAD_GALERIA);
                        } catch (RuntimeException erro) {
                            pedindoPermissaoDownloadGaleria = false;
                        }
                    });
                    // Nenhum arquivo foi criado. A pessoa pode confirmar e pedir outra cópia.
                    return "PERMISSAO_ARMAZENAMENTO";
                }
                String mime = tipo == null || tipo.isEmpty() ? "application/octet-stream" : tipo.split(";", 2)[0];
                try {
                    String id = java.util.UUID.randomUUID().toString();
                    copiasDaGaleria.put(id, CopiaGaleria.abrir(getContentResolver(), nomeSeguro(nome, mime), mime, total));
                    return id;
                } catch (IOException | RuntimeException erro) {
                    return "";
                }
            }
        }

        @JavascriptInterface
        public boolean gravarParteGaleria(String id, String base64) {
            synchronized (copiasDaGaleria) {
                CopiaGaleria copia = copiasDaGaleria.get(id);
                if (!noNordTool() || copia == null) return false;
                try {
                    if (copia.gravar(base64)) return true;
                } catch (IOException | RuntimeException erro) { /* limpa apenas esta exportação */ }
                copiasDaGaleria.remove(id);
                copia.cancelar();
                return false;
            }
        }

        @JavascriptInterface
        public boolean concluirCopiaGaleria(String id) {
            synchronized (copiasDaGaleria) {
                CopiaGaleria copia = copiasDaGaleria.remove(id);
                if (copia == null) return false;
                try {
                    if (noNordTool() && copia.concluir()) return true;
                } catch (IOException | RuntimeException erro) { /* limpa apenas esta exportação */ }
                copia.cancelar();
                return false;
            }
        }

        @JavascriptInterface
        public void cancelarCopiaGaleria(String id) {
            synchronized (copiasDaGaleria) {
                CopiaGaleria copia = copiasDaGaleria.remove(id);
                if (copia != null) copia.cancelar();
            }
        }

        /** Começa um download em pedaços; devolve o id a usar em parteArquivo/fimArquivo ("" se não deu). */
        @JavascriptInterface
        public String inicioArquivo(String nome, String tipo) {
            try {
                File temp = File.createTempFile("download", ".parte", tela().getCacheDir());
                String id = java.util.UUID.randomUUID().toString();
                recebendo.put(id, new Recebendo(temp, nome, tipo));
                return id;
            } catch (IOException erro) {
                tela().avisar("Não foi possível salvar o arquivo.");
                return "";
            }
        }

        /** Grava mais um pedaço (base64). false se o download não existe mais ou deu erro. */
        @JavascriptInterface
        public boolean parteArquivo(String id, String base64) {
            Recebendo r = id == null ? null : recebendo.get(id);
            if (r == null) return false;
            try {
                r.saida.write(Base64.decode(base64, Base64.DEFAULT));
                return true;
            } catch (IOException | IllegalArgumentException erro) {
                recebendo.remove(id);
                r.descartar();
                tela().avisar("Não foi possível salvar o arquivo.");
                return false;
            }
        }

        /** Último pedaço chegou: copia para Downloads em segundo plano e apaga o temporário. */
        @JavascriptInterface
        public void fimArquivo(String id) {
            Recebendo r = id == null ? null : recebendo.remove(id);
            if (r == null) return;
            new Thread(() -> {
                try {
                    r.saida.close();
                    tela().copiarParaDownloads(r.temp, r.nome, r.tipo);
                } catch (IOException | RuntimeException erro) {
                    tela().avisar("Não foi possível salvar o arquivo.");
                } finally {
                    r.descartar();
                }
            }, "nordtool-download").start();
        }

        @JavascriptInterface
        public void cancelarArquivo(String id) {
            Recebendo r = id == null ? null : recebendo.remove(id);
            if (r != null) r.descartar();
        }

        @JavascriptInterface
        public void salvar(String dataUrl, String nome) {
            try {
                tela().salvarNosDownloads(dataUrl, nome);
            } catch (IOException | IllegalArgumentException erro) {
                tela().avisar("Não foi possível salvar o arquivo.");
            }
        }

        @JavascriptInterface
        public void falhou() {
            tela().avisar("Não foi possível baixar o arquivo.");
        }

        /** Versão instalada (Configurações → App Android). */
        @JavascriptInterface
        public int versaoApp() {
            return BuildConfig.VERSION_CODE;
        }

        @JavascriptInterface
        public String nomeVersaoApp() {
            return BuildConfig.VERSION_NAME;
        }

        /** Repertório → Drumcam: este celular vira a câmera (grava e é achado no Wi-Fi e pela internet). */
        @JavascriptInterface
        public void drumcamCamera() {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> tela().startActivity(new Intent(tela(), br.com.nordtool.app.drumcam.CameraActivity.class)));
        }

        /** Repertório → Drumcam: procura a câmera no Wi-Fi e abre o painel completo dela (com download dos vídeos). */
        @JavascriptInterface
        public void drumcamControlar() {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> tela().startActivity(new Intent(tela(), br.com.nordtool.app.drumcam.ControleActivity.class)));
        }

        /** App 16.0, Nord Games: abre o controle Bluetooth (o celular vira gamepad do computador). */
        @JavascriptInterface
        public void abrirControleBluetooth() {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> tela().startActivity(new Intent(tela(), br.com.nordtool.app.controle.GamepadActivity.class)));
        }

        /** App 0.0.0.0 (versionCode 19): o mesmo, e o PC vê o controle com este nome ("Nome da pessoa Gamepad"). */
        @JavascriptInterface
        public void abrirControleBluetoothComNome(String nome) {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> tela().startActivity(new Intent(tela(), br.com.nordtool.app.controle.GamepadActivity.class)
                    .putExtra(br.com.nordtool.app.controle.GamepadActivity.EXTRA_NOME, nome)));
        }

        /** SPEC-40 E114 (app 1.2.x): o auto click está ligado nos Ajustes de acessibilidade? */
        @JavascriptInterface
        public boolean autoClickLigado() {
            return tela().noNordTool() && br.com.nordtool.app.autoclick.ServicoAutoClick.ligado();
        }

        @JavascriptInterface
        public boolean autoClickRodando() {
            return tela().noNordTool() && br.com.nordtool.app.autoclick.ServicoAutoClick.rodando();
        }

        /** Abre os Ajustes de acessibilidade, onde a pessoa liga o auto click à mão. */
        @JavascriptInterface
        public void autoClickAbrirAjustes() {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> {
                try {
                    tela().startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
                } catch (ActivityNotFoundException e) {
                    Toast.makeText(tela(), "Abra Ajustes > Acessibilidade e ligue o NordTool Auto click.", Toast.LENGTH_LONG).show();
                }
            });
        }

        /** Começa o roteiro (JSON da página) e volta para o app de antes; falso se o serviço está desligado ou o roteiro é inválido. */
        @JavascriptInterface
        public boolean autoClickIniciar(String roteiro) {
            if (!tela().noNordTool()) return false;
            int r = br.com.nordtool.app.autoclick.ServicoAutoClick.iniciar(roteiro);
            if (r == br.com.nordtool.app.autoclick.ServicoAutoClick.RECUSADO) return false;
            tela().runOnUiThread(() -> {
                // Parte 4: com imagem, o Android pergunta se o NordTool pode ver a tela, a cada roteiro.
                if (r == br.com.nordtool.app.autoclick.ServicoAutoClick.PEDIR_CAPTURA) tela().startActivity(new Intent(tela(), br.com.nordtool.app.autoclick.PedirCaptura.class));
                else tela().moveTaskToBack(true);
            });
            return true;
        }

        /** O último aviso do auto click, uma vez (por exemplo, a captura de tela recusada), ou null. */
        @JavascriptInterface
        public String autoClickAviso() {
            return tela().noNordTool() ? br.com.nordtool.app.autoclick.ServicoAutoClick.aviso() : null;
        }

        /** Parte 3: sai da frente e deixa a pessoa marcar os pontos tocando na tela; volta sozinho ao concluir. */
        @JavascriptInterface
        public boolean autoClickMarcar(boolean comTempos) {
            if (!tela().noNordTool() || !br.com.nordtool.app.autoclick.ServicoAutoClick.marcar(comTempos)) return false;
            tela().runOnUiThread(() -> tela().moveTaskToBack(true));
            return true;
        }

        /** O resultado da última marcação, uma vez: JSON com os passos, "" se cancelou, null se não há nada novo. */
        @JavascriptInterface
        public String autoClickPontos() {
            return tela().noNordTool() ? br.com.nordtool.app.autoclick.ServicoAutoClick.pontosMarcados() : null;
        }

        @JavascriptInterface
        public void autoClickParar() {
            br.com.nordtool.app.autoclick.ServicoAutoClick.parar();
        }

        /** App 11.0: a câmera ao vivo roda num serviço, fora desta tela (o NordTool fica livre e fechar o app não para). */
        @JavascriptInterface
        public boolean cameraEmSegundoPlano() {
            return tela().noNordTool();
        }

        /** "Ser câmera": liga a câmera em segundo plano com este nome (e a sessão atual, se o aparelho não tiver token). */
        @JavascriptInterface
        public void ligarCameraServico(String nome, String sessao) {
            if (!tela().noNordTool()) return;
            String s = sessao == null || sessao.length() > 20_000 ? "" : sessao;
            tela().runOnUiThread(() -> tela().pedirCameraEmSegundoPlano(nome, s));
        }

        /** "Desligar câmera": o único jeito de a câmera sair do ar. */
        @JavascriptInterface
        public void desligarCameraServico() {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> {
                ServicoAoVivo.desligar(tela());
                tela().avisarPagina();
            });
        }

        /** Estado da câmera em segundo plano: JSON com ligada, janela e o que a página da câmera contou. */
        @JavascriptInterface
        public String estadoCameraServico() {
            if (!tela().noNordTool()) return "{}";
            try {
                JSONObject j = new JSONObject();
                j.put("ligada", ServicoAoVivo.ativo);
                j.put("janela", ServicoAoVivo.comJanela);
                String e = ServicoAoVivo.estado;
                j.put("camera", e == null || e.isEmpty() ? JSONObject.NULL : new JSONObject(e));
                return j.toString();
            } catch (org.json.JSONException ex) {
                return "{\"ligada\":" + ServicoAoVivo.ativo + "}";
            }
        }

        /** Drumcam ao vivo (v3): mantém a tela ligada enquanto o celular é câmera ao vivo. */
        @JavascriptInterface
        public void manterTelaLigada(boolean ligada) {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> {
                if (ligada) tela().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else tela().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** O app (7.x+) libera câmera e microfone para a página (Drumcam ao vivo). */
        @JavascriptInterface
        public boolean cameraNaPagina() {
            return tela().noNordTool();
        }

        /** Repertório → Drumcam: este celular está como câmera agora? */
        @JavascriptInterface
        public boolean drumcamAtiva() {
            return tela().noNordTool() && br.com.nordtool.app.drumcam.ServicoCamera.ativa();
        }

        /** Botão "Instalar a última versão" (10.0+): baixa e instala a versão publicada, mesmo que seja a mesma. */
        @JavascriptInterface
        public void instalarUltimaVersao() {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> Atualizador.instalarUltima(tela()));
        }

        /** Botão "Verificar atualizações": confere na hora e, havendo versão nova, baixa e pede a autorização. */
        @JavascriptInterface
        public void verificarAtualizacao() {
            if (!tela().noNordTool()) return;
            tela().runOnUiThread(() -> Atualizador.verificarAgora(tela()));
        }
    }

    /** Mantém o NordTool dentro do app e abre os outros links no navegador. */
    private final class Navegacao extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView vista, WebResourceRequest pedido) {
            Uri endereco = pedido.getUrl();
            String esquema = endereco.getScheme();
            if (("https".equals(esquema) || "http".equals(esquema)) && hostDoApp != null
                    && hostDoApp.equalsIgnoreCase(endereco.getHost())) {
                return false;
            }
            abrirFora(endereco);
            return true;
        }

        @Override
        public void onPageStarted(WebView vista, String url, Bitmap icone) {
            hostAtual = null;
            cancelarCopiasDaGaleria();
            hostAtual = Uri.parse(url).getHost();
            vista.evaluateJavascript(SCRIPT_DOWNLOADS, null);
        }

        @Override
        public void doUpdateVisitedHistory(WebView vista, String url, boolean recarregou) {
            hostAtual = Uri.parse(url).getHost();
        }

        @Override
        public void onPageFinished(WebView vista, String url) {
            vista.evaluateJavascript(SCRIPT_DOWNLOADS, null);
        }
    }

    /** Resposta do Android ao pedido de câmera/microfone: libera para a página só o que foi permitido. */
    @Override
    public void onRequestPermissionsResult(int pedido, String[] permissoes, int[] resultados) {
        super.onRequestPermissionsResult(pedido, permissoes, resultados);
        if (pedido == PEDIDO_DOWNLOAD_GALERIA) {
            pedindoPermissaoDownloadGaleria = false;
            return;
        }
        if (pedido == PEDIDO_PERMISSAO_FOTO) {
            Intent alternativa = escolhaPendente;
            escolhaPendente = null;
            if (retornoArquivo == null || alternativa == null) return;
            if (permitido(android.Manifest.permission.CAMERA)) {
                abrirCameraDeFoto(alternativa);
            } else {
                avisar("Sem acesso à câmera. Escolha a foto ou permita a câmera nas configurações do app.");
                escolherArquivoDepois(alternativa);
            }
            return;
        }
        if (pedido == PEDIDO_CAMERA_SERVICO) {
            aguardandoPermissaoDeCamera = false;
            seguirParaSobreposicao();
            return;
        }
        if (pedido != PEDIDO_CAMERA || pedidoDaPagina == null) return;
        PermissionRequest p = pedidoDaPagina;
        pedidoDaPagina = null;
        liberarParaPagina(p);
    }

    /** O campo aceita foto? (image/*, image/jpeg, .jpg… ou sem accept). */
    private static boolean aceitaFoto(String[] tipos) {
        if (tipos == null) return true;
        boolean algum = false;
        for (String t : tipos) {
            if (t == null) continue;
            for (String parte : t.split(",")) {
                String tipo = parte.trim().toLowerCase(java.util.Locale.ROOT);
                if (tipo.isEmpty()) continue;
                algum = true;
                if (tipo.startsWith("image/") || tipo.equals(".jpg") || tipo.equals(".jpeg") || tipo.equals(".png")) return true;
            }
        }
        return !algum;
    }

    /**
     * Abre o app da câmera para a foto do campo da página, salvando no {@link ProvedorFotos}. Se não houver câmera,
     * cai na escolha de arquivo de sempre (galeria).
     */
    private void abrirCameraDeFoto(Intent alternativa) {
        try {
            Uri destino = ProvedorFotos.novaFoto(this);
            Intent camera = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            camera.putExtra(MediaStore.EXTRA_OUTPUT, destino);
            camera.setClipData(ClipData.newRawUri("foto", destino));
            camera.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            fotoDaCamera = destino;
            startActivityForResult(camera, PEDIDO_FOTO_CAMERA);
        } catch (ActivityNotFoundException | IOException | SecurityException erro) {
            fotoDaCamera = null;
            avisar("Não deu para abrir a câmera. Escolha a foto no celular.");
            escolherArquivoDepois(alternativa);
        }
    }

    /** Escolha de arquivo fora do onShowFileChooser: sem app para escolher, devolve nada à página. */
    private void escolherArquivoDepois(Intent escolha) {
        try {
            startActivityForResult(Intent.createChooser(escolha, "Escolher arquivo"), PEDIDO_ARQUIVO);
        } catch (ActivityNotFoundException erro) {
            if (retornoArquivo != null) retornoArquivo.onReceiveValue(null);
            retornoArquivo = null;
            avisar("Nenhum app para escolher arquivos.");
        }
    }

    private boolean permitido(String permissao) {
        return Build.VERSION.SDK_INT < 23 || checkSelfPermission(permissao) == PackageManager.PERMISSION_GRANTED;
    }

    /** Dá à página só os recursos que o Android já permitiu (câmera e/ou microfone); nada permitido, nega. */
    private void liberarParaPagina(PermissionRequest p) {
        java.util.List<String> dar = new java.util.ArrayList<>();
        for (String r : p.getResources()) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r) && permitido("android.permission.CAMERA")) dar.add(r);
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r) && permitido("android.permission.RECORD_AUDIO")) dar.add(r);
        }
        if (dar.isEmpty()) p.deny();
        else p.grant(dar.toArray(new String[0]));
    }

    /** Envio de arquivos pelos campos de upload do NordTool e câmera/microfone para a página do NordTool. */
    private final class Janela extends WebChromeClient {
        @Override
        public void onPermissionRequest(PermissionRequest pedido) {
            runOnUiThread(() -> {
                // Só a página do próprio NordTool, e só câmera e microfone.
                String host = pedido.getOrigin() == null ? null : pedido.getOrigin().getHost();
                boolean doApp = hostDoApp != null && hostDoApp.equalsIgnoreCase(host);
                java.util.List<String> faltam = new java.util.ArrayList<>();
                for (String r : pedido.getResources()) {
                    if (!PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r) && !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) doApp = false;
                    if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r) && !permitido("android.permission.CAMERA")) faltam.add("android.permission.CAMERA");
                    if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r) && !permitido("android.permission.RECORD_AUDIO")) faltam.add("android.permission.RECORD_AUDIO");
                }
                if (!doApp) { pedido.deny(); return; }
                if (faltam.isEmpty() || Build.VERSION.SDK_INT < 23) { liberarParaPagina(pedido); return; }
                if (pedidoDaPagina != null) pedidoDaPagina.deny();
                pedidoDaPagina = pedido;
                requestPermissions(faltam.toArray(new String[0]), PEDIDO_CAMERA);
            });
        }

        @Override
        public void onPermissionRequestCanceled(PermissionRequest pedido) {
            if (pedidoDaPagina == pedido) pedidoDaPagina = null;
        }

        @Override
        public boolean onShowFileChooser(WebView vista, ValueCallback<Uri[]> retorno, FileChooserParams parametros) {
            if (retornoArquivo != null) retornoArquivo.onReceiveValue(null);
            retornoArquivo = retorno;
            try {
                Intent escolha = parametros.createIntent();
                if (parametros.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                    escolha.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                // Campo com capture (ex.: "Tirar foto"): abre a câmera direto, como no navegador do celular.
                // Sem isto o WebView só monta a escolha de arquivos, e o Android novo mostra só a galeria.
                if (parametros.isCaptureEnabled() && aceitaFoto(parametros.getAcceptTypes())) {
                    if (permitido(android.Manifest.permission.CAMERA)) {
                        abrirCameraDeFoto(escolha);
                    } else {
                        escolhaPendente = escolha;
                        requestPermissions(new String[]{android.Manifest.permission.CAMERA}, PEDIDO_PERMISSAO_FOTO);
                    }
                    return true;
                }
                startActivityForResult(Intent.createChooser(escolha, "Escolher arquivo"), PEDIDO_ARQUIVO);
                return true;
            } catch (ActivityNotFoundException erro) {
                retornoArquivo = null;
                avisar("Nenhum app para escolher arquivos.");
                return false;
            }
        }
    }
}
