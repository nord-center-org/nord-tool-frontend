package br.com.nordtool.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.List;

/**
 * App 0.0.0.1: endereço {@code content://} onde o app da câmera salva a foto pedida por um campo de foto da página
 * ({@code <input type="file" capture>}, como o "Tirar foto" do relatório fotográfico). As fotos ficam no cache
 * privado do app; só este app e o app da câmera (com a permissão dada no pedido) alcançam o arquivo.
 * Feito sem androidx (o app não tem dependências), no lugar do FileProvider.
 */
public class ProvedorFotos extends ContentProvider {

    private static final String PASTA = "fotos-camera";
    private static final long UM_DIA = 24L * 60 * 60 * 1000;

    static String autoridade(Context contexto) {
        return contexto.getPackageName() + ".fotos";
    }

    /** Cria o arquivo vazio da próxima foto e devolve o endereço dele; apaga antes as fotos com mais de um dia. */
    static Uri novaFoto(Context contexto) throws IOException {
        File pasta = new File(contexto.getCacheDir(), PASTA);
        if (!pasta.isDirectory() && !pasta.mkdirs()) throw new IOException("não deu para criar a pasta das fotos");
        File[] antigas = pasta.listFiles();
        long limite = System.currentTimeMillis() - UM_DIA;
        if (antigas != null) {
            for (File f : antigas) {
                if (f.lastModified() < limite) //noinspection ResultOfMethodCallIgnored
                    f.delete();
            }
        }
        File foto = File.createTempFile("foto-", ".jpg", pasta);
        return new Uri.Builder().scheme("content").authority(autoridade(contexto)).appendPath(foto.getName()).build();
    }

    /** Tamanho da foto salva pela câmera (0 se ela não salvou nada). */
    static long tamanho(Context contexto, Uri endereco) {
        File f = arquivo(contexto, endereco);
        return f == null ? 0 : f.length();
    }

    /** Só nomes criados por {@link #novaFoto}, dentro da pasta das fotos (nada de "../"). */
    private static File arquivo(Context contexto, Uri endereco) {
        if (contexto == null || endereco == null || !autoridade(contexto).equals(endereco.getAuthority())) return null;
        List<String> partes = endereco.getPathSegments();
        if (partes.size() != 1 || !partes.get(0).matches("foto-[0-9]+\\.jpg")) return null;
        return new File(new File(contexto.getCacheDir(), PASTA), partes.get(0));
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public String getType(Uri endereco) {
        return arquivo(getContext(), endereco) == null ? null : "image/jpeg";
    }

    @Override
    public ParcelFileDescriptor openFile(Uri endereco, String modo) throws FileNotFoundException {
        File f = arquivo(getContext(), endereco);
        if (f == null) throw new FileNotFoundException("foto desconhecida");
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.parseMode(modo));
    }

    /** Nome e tamanho, que a página recebe como nome do arquivo escolhido. */
    @Override
    public Cursor query(Uri endereco, String[] projecao, String selecao, String[] argumentos, String ordem) {
        File f = arquivo(getContext(), endereco);
        if (f == null) return null;
        String[] colunas = projecao != null ? projecao : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        Object[] linha = new Object[colunas.length];
        for (int i = 0; i < colunas.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(colunas[i])) linha[i] = f.getName();
            else if (OpenableColumns.SIZE.equals(colunas[i])) linha[i] = f.length();
        }
        MatrixCursor cursor = new MatrixCursor(colunas, 1);
        cursor.addRow(linha);
        return cursor;
    }

    @Override
    public Uri insert(Uri endereco, ContentValues valores) {
        throw new UnsupportedOperationException();
    }

    @Override
    public int delete(Uri endereco, String selecao, String[] argumentos) {
        return 0;
    }

    @Override
    public int update(Uri endereco, ContentValues valores, String selecao, String[] argumentos) {
        return 0;
    }
}
