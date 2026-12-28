package br.com.nordtool.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.IOException;

/**
 * Confere em segundo plano, sem notificação fixa, a caixa de notificações da pessoa (avisos do cronograma, do SAC e,
 * para administradores, as alterações feitas por qualquer pessoa, com o nome de quem fez) e mostra cada aviso novo
 * nas notificações do celular. É uma tarefa agendada no Android (a cada 15 minutos, o mínimo que ele permite, só
 * com internet) e continua agendada depois de reiniciar o celular. App v18: antes era um serviço em primeiro plano
 * a cada 30 segundos, que obrigava o aviso fixo "NordTool ativo".
 */
public class ServicoSegundoPlano extends JobService {

    /** Canal do aviso fixo dos apps até a v17: apagado ao abrir o app, para sumir das configurações. */
    static final String CANAL_SERVICO = "segundo_plano";
    static final String CANAL_AVISOS = "avisos";
    static final String EXTRA_URL = "url";
    private static final int ID_TAREFA = 1;
    private static final int ID_DESCONECTADO = 2;
    private static final long INTERVALO_MS = 15 * 60_000L;

    /** Token de acesso guardado entre uma conferência e outra enquanto o processo do app vive. */
    private static volatile String acesso;
    /** Quando o token de acesso vence (relógio do celular, em ms); o app pede outro um minuto antes. */
    private static volatile long acessoAte;

    private volatile Thread laco;

    /** Agenda a conferência periódica (se houver aparelho registrado). Chamar de novo não muda o agendamento. */
    static void iniciar(Context contexto) {
        if (!new Armazenamento(contexto).temAparelho()) return;
        JobScheduler agenda = contexto.getSystemService(JobScheduler.class);
        if (agenda == null) return;
        if (agenda.getPendingJob(ID_TAREFA) != null) return;
        JobInfo tarefa = new JobInfo.Builder(ID_TAREFA, new ComponentName(contexto, ServicoSegundoPlano.class))
                .setPeriodic(INTERVALO_MS)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPersisted(true)
                .build();
        try {
            agenda.schedule(tarefa);
        } catch (RuntimeException ignorado) {
            // o Android pode recusar agendar; o app tenta de novo ao abrir
        }
    }

    static void parar(Context contexto) {
        JobScheduler agenda = contexto.getSystemService(JobScheduler.class);
        if (agenda != null) agenda.cancel(ID_TAREFA);
        acesso = null;
    }

    static void criarCanais(Context contexto) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = contexto.getSystemService(NotificationManager.class);
        nm.deleteNotificationChannel(CANAL_SERVICO);
        NotificationChannel avisos = new NotificationChannel(CANAL_AVISOS, "Avisos do NordTool", NotificationManager.IMPORTANCE_HIGH);
        avisos.setDescription("Demandas, SAC e alterações feitas no NordTool.");
        nm.createNotificationChannel(avisos);
    }

    @Override
    public boolean onStartJob(JobParameters parametros) {
        criarCanais(this);
        Thread t = new Thread(() -> {
            try {
                verificar();
            } catch (Api.Desconectado e) {
                desconectado();
            } catch (IOException | RuntimeException e) {
                // sem rede ou servidor fora: confere de novo na próxima vez
            }
            jobFinished(parametros, false);
        }, "nordtool-avisos");
        laco = t;
        t.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters parametros) {
        Thread t = laco;
        if (t != null) t.interrupt();
        return false;
    }

    private void verificar() throws IOException, Api.Desconectado {
        Armazenamento dados = new Armazenamento(this);
        String api = dados.api();
        String token = dados.token();
        if (api == null || token == null) {
            parar(this);
            return;
        }
        if (acesso == null || System.currentTimeMillis() > acessoAte) renovarAcesso(api, token);
        JSONObject caixa = Api.caixa(api, acesso, dados.ultimo());
        if (caixa == null) {
            // token de acesso recusado (sessão encerrada): pede outro na próxima volta
            acesso = null;
            return;
        }
        long ultimo = caixa.optLong("nrUltimo", 0);
        JSONArray itens = caixa.optJSONArray("itens");
        long lido = dados.ultimo() < 0 ? ultimo : dados.ultimo();
        if (itens != null) {
            for (int i = 0; i < itens.length(); i++) {
                JSONObject item = itens.optJSONObject(i);
                if (item == null) continue;
                mostrar(item);
                lido = Math.max(lido, item.optLong("nrSeq", lido));
            }
            // Mais de uma página de avisos: continua de onde parou; senão, do fim da caixa.
            if (itens.length() < 50) lido = Math.max(lido, ultimo);
        }
        dados.ultimo(lido);
    }

    private void renovarAcesso(String api, String token) throws IOException, Api.Desconectado {
        JSONObject sessao = Api.entrar(api, token);
        acesso = sessao.optString("token", null);
        // Duração do token (minutos) contada pelo relógio do celular: não depende do celular estar com a hora certa.
        long minutos = Math.max(2, sessao.optLong("inatividadeMinutos", 10));
        acessoAte = System.currentTimeMillis() + (minutos - 1) * 60_000L;
    }

    private void mostrar(JSONObject item) {
        long id = item.optLong("id");
        String titulo = item.optString("txTitulo", "NordTool");
        String corpo = item.optString("txCorpo", "");
        String url = item.isNull("txUrl") ? null : item.optString("txUrl", null);
        int idNotificacao = (int) (100 + (id % 1_000_000_000L));
        Notification n = construtor(CANAL_AVISOS)
                .setContentTitle(titulo)
                .setContentText(corpo)
                .setStyle(new Notification.BigTextStyle().bigText(corpo))
                .setContentIntent(abrir(this, url, idNotificacao))
                .setAutoCancel(true)
                .setWhen(System.currentTimeMillis())
                .setShowWhen(true)
                .build();
        notificar(idNotificacao, n);
    }

    private void desconectado() {
        new Armazenamento(this).esquecer();
        notificar(ID_DESCONECTADO, construtor(CANAL_AVISOS)
                .setContentTitle("NordTool desconectado")
                .setContentText("Entre de novo com a sua senha para voltar a receber os avisos.")
                .setContentIntent(abrir(this, null, ID_DESCONECTADO))
                .setAutoCancel(true)
                .build());
        parar(this);
    }

    private void notificar(int id, Notification n) {
        try {
            getSystemService(NotificationManager.class).notify(id, n);
        } catch (SecurityException ignorado) {
            // sem permissão de notificação (Android 13+): a pessoa liga nas configurações
        }
    }

    private Notification.Builder construtor(String canal) {
        Notification.Builder b = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, canal) : new Notification.Builder(this);
        return b.setSmallIcon(R.drawable.ic_notificacao).setColor(0xFF2563EB);
    }

    static PendingIntent abrir(Context contexto, String url, int pedido) {
        Intent intencao = new Intent(contexto, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (url != null && url.startsWith("/")) intencao.putExtra(EXTRA_URL, url);
        return PendingIntent.getActivity(contexto, pedido, intencao, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
