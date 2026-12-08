package br.com.nordtool.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Uma cópia incompleta nunca vira um download visível nem toca no vídeo original da WebView. */
final class CopiaGaleria {
    static final int PARTE_MAXIMA = 256 * 1024;
    private final ContentResolver resolver;
    private final Uri uri;
    private final File parcial;
    private final File destino;
    private final OutputStream saida;
    private final long total;
    private long gravado;

    private CopiaGaleria(ContentResolver resolver, Uri uri, File parcial, File destino, OutputStream saida, long total) {
        this.resolver = resolver;
        this.uri = uri;
        this.parcial = parcial;
        this.destino = destino;
        this.saida = saida;
        this.total = total;
    }

    static CopiaGaleria abrir(ContentResolver resolver, String nome, String mime, long total) throws IOException {
        if (total <= 0) throw new IOException("arquivo vazio");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues valores = new ContentValues();
            valores.put(MediaStore.Downloads.DISPLAY_NAME, nome);
            valores.put(MediaStore.Downloads.MIME_TYPE, mime);
            valores.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/");
            valores.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, valores);
            if (uri == null) throw new IOException("Downloads indisponível");
            try {
                OutputStream saida = resolver.openOutputStream(uri, "w");
                if (saida == null) throw new IOException("Downloads indisponível");
                return new CopiaGaleria(resolver, uri, null, null, saida, total);
            } catch (IOException | RuntimeException erro) {
                try { resolver.delete(uri, null, null); } catch (RuntimeException ignorado) { /* só limpa a nova cópia */ }
                throw erro;
            }
        }

        File pasta = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
        if (!pasta.isDirectory() && !pasta.mkdirs()) throw new IOException("Downloads indisponível");
        // O prefixo reservado por createTempFile também dá identidade única à cópia final.
        File parcial = File.createTempFile(".nordtool-", ".part", pasta);
        File destino = new File(pasta, parcial.getName().substring(1, parcial.getName().length() - 5) + "-" + nome);
        try {
            return new CopiaGaleria(resolver, null, parcial, destino, new FileOutputStream(parcial), total);
        } catch (IOException | RuntimeException erro) {
            parcial.delete();
            throw erro;
        }
    }

    synchronized boolean gravar(String texto) throws IOException {
        if (texto == null || texto.isEmpty() || texto.length() > ((PARTE_MAXIMA + 2) / 3) * 4) return false;
        byte[] bytes = Base64.decode(texto, Base64.DEFAULT);
        if (bytes.length == 0 || bytes.length > PARTE_MAXIMA || bytes.length > total - gravado) return false;
        saida.write(bytes);
        gravado += bytes.length;
        return true;
    }

    synchronized boolean concluir() throws IOException {
        if (gravado != total) return false;
        saida.close();
        if (uri != null) {
            ContentValues valores = new ContentValues();
            valores.put(MediaStore.Downloads.IS_PENDING, 0);
            return resolver.update(uri, valores, null, null) == 1;
        }
        // Não publica resultado parcial nem substitui arquivo que já exista.
        return parcial.length() == total && !destino.exists() && parcial.renameTo(destino);
    }

    synchronized void cancelar() {
        try { saida.close(); } catch (IOException ignorado) { /* só a cópia pode estar incompleta */ }
        if (uri != null) {
            try { resolver.delete(uri, null, null); } catch (RuntimeException ignorado) { /* item pode ter sido removido pelo Android */ }
        } else if (parcial != null) parcial.delete();
    }
}
