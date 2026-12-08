import { useArquivoSoltoNoEditor } from "@/react-app/hooks/useArquivoSoltoNoEditor";
import { ROTAS_EDICAO } from "@/react-app/utils/soltarNoEditor";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Film, FileVideo, Loader2 } from "lucide-react";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { aoMudarGaleria, galeria, idAleatorio, type ItemGaleria } from "@/react-app/components/drumcam/armazenamento";

const EditorVideo = lazy(() => import("@/react-app/components/drumcam/editor/EditorVideo"));

const MIMES = { mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", ogv: "video/ogg", m4v: "video/mp4" } as const;

function validarVideo(arquivo: File): Promise<{ mime: string; duracao?: number }> {
  const extensao = arquivo.name.toLowerCase().split(".").pop() as keyof typeof MIMES;
  const mime = arquivo.type.startsWith("video/") ? arquivo.type
    : Object.prototype.hasOwnProperty.call(MIMES, extensao) ? MIMES[extensao] : "";
  if (!mime || !arquivo.size) return Promise.reject(new Error("Escolha um arquivo de vídeo válido."));
  const url = URL.createObjectURL(arquivo);
  const video = document.createElement("video");
  video.preload = "metadata";
  return new Promise((resolver, falhar) => {
    const limpar = () => {
      window.clearTimeout(limite);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
    };
    const erro = () => {
      limpar();
      falhar(new Error("Não foi possível abrir este vídeo neste aparelho. Confira o arquivo ou tente MP4 ou WebM."));
    };
    const limite = window.setTimeout(erro, 10_000);
    video.onloadedmetadata = () => {
      if (!video.videoWidth) { erro(); return; }
      const duracao = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : undefined;
      limpar();
      resolver({ mime, duracao });
    };
    video.onerror = erro;
    video.src = url;
  });
}

export default function FerramentaEditorVideo() {
  const [lista, setLista] = useState<ItemGaleria[]>([]);
  const [editando, setEditando] = useState<ItemGaleria | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [carregandoGaleria, setCarregandoGaleria] = useState(true);
  const [erroArquivo, setErroArquivo] = useState("");
  const [erroGaleria, setErroGaleria] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const ativo = useRef(false);

  useEffect(() => {
    ativo.current = true;
    return () => { ativo.current = false; };
  }, []);

  useEffect(() => {
    let montado = true, controle = 0;
    async function carregar() {
      const solicitacao = ++controle;
      try {
        const itens = await galeria.listar();
        if (!montado || solicitacao !== controle) return;
        setLista(itens.filter(i => i.tipo === "video").slice(0, 12));
        setErroGaleria(false);
      } catch {
        if (montado && solicitacao === controle) setErroGaleria(true);
      } finally {
        if (montado && solicitacao === controle) setCarregandoGaleria(false);
      }
    }
    void carregar();
    const sair = aoMudarGaleria(() => void carregar());
    return () => { montado = false; sair(); };
  }, [tentativa]);

  async function abrir(arquivo: File) {
    setOcupado(true);
    setErroArquivo("");
    try {
      const { mime, duracao } = await validarVideo(arquivo);
      if (!ativo.current) return;
      const item: ItemGaleria = {
        id: idAleatorio(), tipo: "video", origem: "clipe", nome: arquivo.name,
        criadoEm: Date.now(), duracao, mime, tamanho: arquivo.size, blob: arquivo,
      };
      await galeria.salvar(item);
      if (ativo.current) setEditando(item);
    } catch (error) {
      if (ativo.current) setErroArquivo(error instanceof Error ? error.message : "Não foi possível importar o vídeo. O arquivo original não foi alterado.");
    } finally {
      if (ativo.current) setOcupado(false);
    }
  }

  useArquivoSoltoNoEditor(ROTAS_EDICAO.video, arquivo => { if (!ocupado) void abrir(arquivo); });

  return (
    <div className="mx-auto max-w-4xl">
      <CabecalhoPagina icone={Film} titulo="Editor de vídeo" subtitulo="Corte, ajuste o áudio e edite um vídeo sem sair do NordTool" />
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="video-importar-titulo">
        <h2 id="video-importar-titulo" className="font-bold text-slate-900">Vídeo deste aparelho</h2>
        <p className="text-sm text-slate-600">Escolha um vídeo para criar uma cópia na Galeria local do Estúdio. O original fica intocado e nada é enviado à nuvem.</p>
        <label className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-800">
          Importar e editar
          <input type="file" accept="video/*,.mp4,.webm,.mov,.m4v,.ogv" disabled={ocupado}
            onChange={e => { const arquivo = e.currentTarget.files?.[0]; e.currentTarget.value = ""; if (arquivo) void abrir(arquivo); }} />
        </label>
        {ocupado && <p role="status" className="text-sm text-slate-600">Importando o vídeo…</p>}
        {erroArquivo && <p role="alert" className="text-sm text-red-700">{erroArquivo}</p>}
      </section>
      <section className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="video-galeria-titulo">
        <h2 id="video-galeria-titulo" className="font-bold text-slate-900">Vídeos recentes da Galeria</h2>
        {carregandoGaleria ? <p role="status" className="text-sm text-slate-600">Carregando a Galeria…</p> : erroGaleria ? (
          <p role="alert" className="text-sm text-red-700">Não foi possível carregar a Galeria. <button type="button" className="underline" onClick={() => { setCarregandoGaleria(true); setTentativa(n => n + 1); }}>Tentar de novo</button></p>
        ) : lista.length === 0 ? <p className="text-sm text-slate-600">Nenhum vídeo guardado neste aparelho.</p> : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {lista.map(item => (
              <li key={item.id} className="min-w-0">
                <button type="button" className="flex w-full items-center gap-2 rounded-xl border border-slate-200 p-3 text-left text-sm hover:bg-blue-50"
                  disabled={ocupado} onClick={() => setEditando(item)}>
                  <FileVideo className="h-4 w-4 shrink-0" /> <span className="truncate">Editar {item.nome}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      {editando && <Suspense fallback={<p className="mt-4 flex items-center gap-2" role="status"><Loader2 className="h-4 w-4 animate-spin" />Abrindo o editor…</p>}>
        <EditorVideo key={editando.id} item={editando} fechar={() => setEditando(null)} />
      </Suspense>}
    </div>
  );
}
