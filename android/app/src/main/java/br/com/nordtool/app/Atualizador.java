package br.com.nordtool.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;

/**
 * Atualização do app: ao abrir, confere {@code /app/versao.json} no NordTool publicado. Se houver versão nova, baixa o
 * APK sozinho. Com a opção ativada, pede uma atualização sem confirmação nas versões compatíveis do Android.
 * O Android só aceita o APK se for do mesmo pacote e assinado com a mesma chave.
 */
final class Atualizador {

    /** Confere de novo ao voltar para o app só depois deste tempo (ao abrir o app, confere sempre). */
    private static final long INTERVALO_MS = 30 * 60_000L;
    private static final String ACAO_RESULTADO = "br.com.nordtool.app.ATUALIZACAO";
    private static final String PREFERENCIAS = "nordtool-atualizador";
    private static final String ATUALIZACAO_AUTOMATICA = "instalar-sem-perguntar";
    private static volatile boolean emAndamento;
    private static volatile boolean estudioGravando;
    private static volatile long ultimaVerificacao;

    private Atualizador() {
    }

    static boolean permiteAutomatica() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.S;
    }

    static boolean automatica(Context app) {
        return permiteAutomatica() && app.getSharedPreferences(PREFERENCIAS, Context.MODE_PRIVATE)
                .getBoolean(ATUALIZACAO_AUTOMATICA, false);
    }

    static void definirAutomatica(Context app, boolean ligada) {
        if (!permiteAutomatica()) return;
        app.getSharedPreferences(PREFERENCIAS, Context.MODE_PRIVATE).edit()
                .putBoolean(ATUALIZACAO_AUTOMATICA, ligada).apply();
        ultimaVerificacao = 0;
    }

    static void sinalizarEstudioGravando(boolean gravando) {
        if (estudioGravando && !gravando) ultimaVerificacao = 0;
        estudioGravando = gravando;
    }

    private static boolean gravacaoEmUso() {
        return estudioGravando || MainActivity.copiandoGaleria() || ServicoAoVivo.ativo
                || br.com.nordtool.app.drumcam.ServicoCamera.ativa();
    }

    /** Confere em segundo plano; {@code abrindo} = o app acabou de abrir (ignora o intervalo). */
    static void verificar(Activity tela, boolean abrindo) {
        conferir(tela, abrindo, false);
    }

    /** Botão "Verificar atualizações" das Configurações: confere na hora e sempre responde com um aviso. */
    static void verificarAgora(Activity tela) {
        if (avisarQuandoGravando(tela, true)) return;
        if (emAndamento) {
            Toast.makeText(tela, "Já estou conferindo a atualização…", Toast.LENGTH_SHORT).show();
            return;
        }
        Toast.makeText(tela, "Conferindo se tem versão nova…", Toast.LENGTH_SHORT).show();
        conferir(tela, true, true);
    }

    /**
     * Botão "Instalar a última versão" (app 10.0+): baixa o APK publicado e manda instalar mesmo que seja a versão que já
     * está no celular (reinstalar por cima). Só não aceita versão mais velha (o Android também não deixaria).
     */
    static void instalarUltima(Activity tela) {
        if (avisarQuandoGravando(tela, true)) return;
        if (emAndamento) {
            Toast.makeText(tela, "Já estou cuidando da atualização…", Toast.LENGTH_SHORT).show();
            return;
        }
        emAndamento = true;
        Toast.makeText(tela, "Conferindo a última versão…", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            try {
                Versao publicada = versaoPublicada();
                if (publicada == null || publicada.codigo <= 0) {
                    emAndamento = false;
                    avisar(tela, "Não achei a versão publicada do app. Tente de novo em instantes.");
                    return;
                }
                if (publicada.codigo < BuildConfig.VERSION_CODE) {
                    emAndamento = false;
                    avisar(tela, "Este celular já tem uma versão mais nova (" + BuildConfig.VERSION_NAME + ") que a publicada.");
                    return;
                }
                tela.runOnUiThread(() -> pedirPermissaoOuBaixar(tela, publicada, true, true));
            } catch (IOException | RuntimeException e) {
                emAndamento = false;
                avisar(tela, "Sem conexão para baixar o app. Tente de novo em instantes.");
            }
        }, "nordtool-reinstalar").start();
    }

    private static void conferir(Activity tela, boolean abrindo, boolean manual) {
        long agora = System.currentTimeMillis();
        if (gravacaoEmUso() || emAndamento || (!abrindo && agora - ultimaVerificacao < INTERVALO_MS)) return;
        emAndamento = true;
        ultimaVerificacao = agora;
        new Thread(() -> {
            try {
                Versao nova = versaoPublicada();
                if (nova != null && nova.codigo > BuildConfig.VERSION_CODE) {
                    tela.runOnUiThread(() -> pedirPermissaoOuBaixar(tela, nova, false, manual));
                    return;
                }
                if (manual) avisar(tela, "Você já está na versão mais nova (" + BuildConfig.VERSION_NAME + ").");
            } catch (IOException | RuntimeException e) {
                // sem rede: confere de novo na próxima vez
                if (manual) avisar(tela, "Sem conexão para conferir a atualização. Tente de novo em instantes.");
            }
            emAndamento = false;
        }, "nordtool-atualizacao").start();
    }

    private static boolean avisarQuandoGravando(Activity tela, boolean manual) {
        if (!gravacaoEmUso()) return false;
        if (manual) avisar(tela, "Finalize a gravação, a câmera ou o download antes de atualizar o app.");
        return true;
    }

    private static void avisar(Activity tela, String texto) {
        tela.runOnUiThread(() -> Toast.makeText(tela, texto, Toast.LENGTH_LONG).show());
    }

    static final class Versao {
        final int codigo;
        final String nome;

        Versao(int codigo, String nome) {
            this.codigo = codigo;
            this.nome = nome;
        }
    }

    private static String base() {
        return BuildConfig.ENDERECO.replaceAll("/+$", "");
    }

    static Versao versaoPublicada() throws IOException {
        HttpURLConnection c = conectar("/app/versao.json");
        try {
            c.setConnectTimeout(15_000);
            c.setReadTimeout(15_000);
            c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache");
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream(); ByteArrayOutputStream saida = new ByteArrayOutputStream()) {
                byte[] b = new byte[4096];
                int n;
                while ((n = in.read(b)) > 0) {
                    if (saida.size() + n > 16_384) throw new IOException("Metadados do APK acima do limite.");
                    saida.write(b, 0, n);
                }
                JSONObject json = new JSONObject(saida.toString("UTF-8"));
                return new Versao(json.optInt("versionCode", 0), json.optString("versionName", ""));
            } catch (org.json.JSONException e) {
                // site sem o arquivo (o servidor devolve a página): sem atualização
                return null;
            }
        } finally {
            c.disconnect();
        }
    }

    /** Android 8+: instalar exige a permissão "Instalar apps desconhecidos" para o NordTool (pedida uma vez). */
    private static void pedirPermissaoOuBaixar(Activity tela, Versao nova, boolean mesmaVersao, boolean manual) {
        if (tela.isFinishing() || tela.isDestroyed() || avisarQuandoGravando(tela, manual)) {
            emAndamento = false;
            ultimaVerificacao = 0;
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !tela.getPackageManager().canRequestPackageInstalls()) {
            new AlertDialog.Builder(tela)
                    .setTitle("Atualização do NordTool")
                    .setMessage((mesmaVersao ? "Para instalar a versão " + nova.nome + " do app" : "Tem uma versão nova do app (" + nova.nome + "). Para o NordTool se atualizar sozinho")
                            + ", "
                            + "permita \"Instalar apps desconhecidos\" na próxima tela e volte para o app.")
                    .setPositiveButton("Permitir", (d, w) -> {
                        emAndamento = false;
                        ultimaVerificacao = 0;
                        try {
                            tela.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + tela.getPackageName())));
                        } catch (RuntimeException e) {
                            Toast.makeText(tela, "Permita instalar apps do NordTool nas configurações do celular.", Toast.LENGTH_LONG).show();
                        }
                    })
                    .setNegativeButton("Agora não", (d, w) -> emAndamento = false)
                    .setOnCancelListener(d -> emAndamento = false)
                    .show();
            return;
        }
        Toast.makeText(tela, "Baixando a versão " + (mesmaVersao ? "" : "nova ") + "do NordTool (" + nova.nome + ")…", Toast.LENGTH_LONG).show();
        Context app = tela.getApplicationContext();
        new Thread(() -> {
            try {
                File apk = baixar(app);
                try {
                    conferirApk(app, apk, nova, mesmaVersao);
                    if (!avisarQuandoGravando(tela, manual)) instalar(app, apk, !mesmaVersao);
                    else {
                        emAndamento = false;
                        ultimaVerificacao = 0;
                    }
                } finally {
                    apk.delete();
                }
            } catch (IOException | RuntimeException e) {
                emAndamento = false;
                tela.runOnUiThread(() -> Toast.makeText(tela, "Não foi possível baixar a atualização. Tento de novo depois.", Toast.LENGTH_LONG).show());
            }
        }, "nordtool-baixar").start();
    }

    @SuppressWarnings("deprecation")
    private static long codigo(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }

    private static HttpURLConnection conectar(String caminho) throws IOException {
        URL url = new URL(base() + caminho + "?t=" + System.currentTimeMillis());
        if (!"https".equals(url.getProtocol())) throw new IOException("Origem de atualização sem HTTPS.");
        HttpURLConnection conexao = (HttpURLConnection) url.openConnection();
        conexao.setInstanceFollowRedirects(false);
        return conexao;
    }

    @SuppressWarnings("deprecation")
    private static Signature[] signatarios(PackageInfo info) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            return info.signingInfo == null ? null : info.signingInfo.getApkContentsSigners();
        }
        return info.signatures;
    }

    @SuppressWarnings("deprecation")
    private static void conferirApk(Context app, File apk, Versao publicada, boolean mesmaVersao) throws IOException {
        PackageManager pm = app.getPackageManager();
        int flags = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo candidato = pm.getPackageArchiveInfo(apk.getPath(), flags);
        if (candidato == null || !app.getPackageName().equals(candidato.packageName)
                || codigo(candidato) != publicada.codigo || codigo(candidato) < BuildConfig.VERSION_CODE
                || (!mesmaVersao && codigo(candidato) == BuildConfig.VERSION_CODE)) {
            throw new IOException("Pacote ou versão do APK não corresponde à atualização.");
        }
        try {
            Signature[] novo = signatarios(candidato);
            Signature[] instalado = signatarios(pm.getPackageInfo(app.getPackageName(), flags));
            if (novo == null || novo.length == 0 || instalado == null
                    || !new HashSet<>(Arrays.asList(novo)).equals(new HashSet<>(Arrays.asList(instalado)))) {
                throw new IOException("A assinatura do APK não corresponde à instalação existente.");
            }
        } catch (PackageManager.NameNotFoundException e) {
            throw new IOException("Não encontrei a instalação existente.", e);
        }
    }

    private static File baixar(Context app) throws IOException {
        File destino = new File(app.getCacheDir(), "atualizacao.apk");
        HttpURLConnection c = conectar("/app/nordtool.apk");
        boolean completo = false;
        try {
            c.setConnectTimeout(15_000);
            c.setReadTimeout(60_000);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            long limite = 128L * 1024 * 1024;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(destino)) {
                byte[] b = new byte[16_384];
                int n;
                long total = 0;
                while ((n = in.read(b)) > 0) {
                    total += n;
                    if (total > limite) throw new IOException("APK acima do limite.");
                    out.write(b, 0, n);
                }
            }
            completo = true;
            return destino;
        } finally {
            c.disconnect();
            if (!completo) destino.delete();
        }
    }

    /** O sistema mantém a decisão final sobre pedir confirmação, mesmo com opção automática habilitada. */
    private static void instalar(Context app, File apk, boolean versaoMaisNova) throws IOException {
        PackageInstaller instalador = app.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(app.getPackageName());
        boolean pedirSilenciosa = versaoMaisNova && automatica(app);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            params.setRequireUserAction(pedirSilenciosa
                    ? PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED
                    : PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
        }
        int id = instalador.createSession(params);
        boolean enviado = false;
        try (PackageInstaller.Session sessao = instalador.openSession(id)) {
            try (InputStream in = new FileInputStream(apk); OutputStream out = sessao.openWrite("nordtool.apk", 0, apk.length())) {
                byte[] b = new byte[16_384];
                int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
                sessao.fsync(out);
            }
            // Confere de novo após a cópia: uma gravação pode ter começado enquanto o APK era preparado.
            if (gravacaoEmUso() || (pedirSilenciosa && !automatica(app))
                    || (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !app.getPackageManager().canRequestPackageInstalls())) {
                ultimaVerificacao = 0;
                return;
            }
            Intent resultado = new Intent(app, Resultado.class).setAction(ACAO_RESULTADO);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            sessao.commit(PendingIntent.getBroadcast(app, id, resultado, flags).getIntentSender());
            enviado = true;
        } finally {
            if (!enviado) {
                emAndamento = false;
                try { instalador.abandonSession(id); } catch (RuntimeException e) { /* O sistema já descartou a sessão. */ }
            }
        }
    }

    /** Resposta do instalador: pede a confirmação da pessoa ou avisa se não deu certo. */
    public static class Resultado extends BroadcastReceiver {
        @Override
        public void onReceive(Context contexto, Intent intencao) {
            int status = intencao.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent confirmar = intencao.getParcelableExtra(Intent.EXTRA_INTENT);
                if (confirmar != null && !gravacaoEmUso()) {
                    confirmar.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    try {
                        contexto.startActivity(confirmar);
                        return;
                    } catch (RuntimeException e) {
                        // Sem tela apta a mostrar a confirmação; tenta de novo ao abrir o app.
                    }
                }
                emAndamento = false;
                ultimaVerificacao = 0;
                int id = intencao.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1);
                if (id >= 0) {
                    try { contexto.getPackageManager().getPackageInstaller().abandonSession(id); }
                    catch (RuntimeException ignorado) { /* A sessão já foi descartada. */ }
                }
                return;
            }
            emAndamento = false;
            if (status != PackageInstaller.STATUS_SUCCESS && status != PackageInstaller.STATUS_FAILURE_ABORTED) {
                Toast.makeText(contexto, "A atualização não foi instalada. Baixe de novo pelo menu do NordTool.", Toast.LENGTH_LONG).show();
            }
        }
    }
}
