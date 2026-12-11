import { useEffect, useRef, useState } from "react";
import { Cloud, Download, Loader2 } from "lucide-react";
import { nomeParaBaixar, tamanhoTexto } from "@/react-app/utils/drumcamAoVivo";
import { baixarCopiaGaleria } from "@/react-app/utils/exportarGaleria";
import type { ItemGaleria } from "./armazenamento";
import { abrirGravacaoNuvem, apagarGravacaoNuvem, elegivelNuvem, enviarGravacaoNuvem, listarGravacoesNuvem, NUVEM_ALTERADA, podeEnviarGravacoes, type VideoNuvem } from "./gravacoesNuvem";

export default function GravacoesNaNuvem({ locais }: { locais: ItemGaleria[] }) {
  const [remotos, setRemotos] = useState<VideoNuvem[]>([]);
  const [falhaLista, setFalhaLista] = useState(false);
  const [avisos, setAvisos] = useState<Record<string, string>>({});
  const [selecionado, setSelecionado] = useState<VideoNuvem>();
  const [atualizar, setAtualizar] = useState(0);
  const feitos = new Set(remotos.map(v => v.id));
  const pendentes = locais.filter(i => elegivelNuvem(i) && !feitos.has(i.id));
  const escrita = podeEnviarGravacoes();
  useEffect(() => {
    let pedido: AbortController | undefined;
    const listar = () => {
      pedido?.abort();
      const atual = new AbortController();
      pedido = atual;
      void listarGravacoesNuvem(atual.signal).then(v => {
        if (!atual.signal.aborted) { setRemotos(v); setFalhaLista(false); }
      }).catch(() => { if (!atual.signal.aborted) setFalhaLista(true); });
    };
    listar();
    const foco = () => { if (document.visibilityState === "visible") listar(); };
    const timer = window.setInterval(foco, 20_000);
    document.addEventListener("visibilitychange", foco);
    window.addEventListener(NUVEM_ALTERADA, listar);
    return () => { pedido?.abort(); clearInterval(timer); document.removeEventListener("visibilitychange", foco); window.removeEventListener(NUVEM_ALTERADA, listar); };
  }, [atualizar]);

  const enviar = (i: ItemGaleria) => {
    if (!i.conta && !confirm('Salvar "' + i.nome + '" na sua conta? A cópia deste aparelho será mantida.')) return;
    setAvisos(a => ({ ...a, [i.id]: "Enviando…" }));
    void enviarGravacaoNuvem(i).then(
      () => setAvisos(a => ({ ...a, [i.id]: "" })),
      e => setAvisos(a => ({ ...a, [i.id]: e instanceof Error ? e.message : "Falha no envio. A cópia local foi mantida." })),
    );
  };
  return <section className="mt-3 space-y-2 rounded-lg border border-white/10 p-2" aria-label="Gravações na nuvem">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="flex items-center gap-1 text-sm font-bold text-white"><Cloud className="h-4 w-4" /> Gravações na nuvem</h3>
      <button type="button" className="text-xs font-bold text-sky-300" onClick={() => setAtualizar(x => x + 1)}>Atualizar</button>
    </div>
    <p className="text-xs text-slate-400">Os vídeos finalizados ficam disponíveis nos seus aparelhos com a mesma conta. As faixas e os projetos de edição ficam neste aparelho.</p>
    {falhaLista && <p role="alert" className="text-xs text-amber-300">A nuvem está indisponível. As gravações deste aparelho continuam na Galeria.</p>}
    {!falhaLista && !remotos.length && <p className="text-xs text-slate-400">Nenhuma gravação na nuvem.</p>}
    <ul className="grid gap-1 sm:grid-cols-2">
      {remotos.map(v => <li key={v.id}>
        <button type="button" className="flex w-full items-center justify-between gap-2 rounded bg-white/5 p-2 text-left text-xs text-white hover:bg-white/10"
          onClick={() => setSelecionado(v)} aria-label={"Assistir da nuvem " + v.nome}>
          <span className="truncate">{v.nome}</span><span className="shrink-0 text-slate-400">{tamanhoTexto(v.tamanho)}</span>
        </button>
      </li>)}
    </ul>
    {escrita && pendentes.length > 0 && <details>
      <summary className="cursor-pointer text-xs font-bold text-sky-300">Vídeos neste aparelho sem cópia na nuvem ({pendentes.length})</summary>
      <ul className="mt-1 space-y-1">{pendentes.map(i => <li key={i.id} className="flex flex-wrap items-center gap-2 p-1 text-xs">
        <span className="text-slate-200">{i.nome}</span>
        <button type="button" disabled={avisos[i.id] === "Enviando…"} onClick={() => enviar(i)} className="rounded bg-sky-700 px-2 py-1 font-bold text-white disabled:opacity-60">Enviar para a nuvem</button>
        {avisos[i.id] && <span role="status" className="text-amber-200">{avisos[i.id]}</span>}
      </li>)}</ul>
    </details>}
    {selecionado && <VideoDaNuvem key={selecionado.id} video={selecionado} fechar={() => setSelecionado(undefined)}
      aoApagar={async () => {
        await apagarGravacaoNuvem(selecionado.id);
        setSelecionado(undefined);
        setAtualizar(x => x + 1);
      }} />}
  </section>;
}

function VideoDaNuvem({ video, fechar, aoApagar }: { video: VideoNuvem; fechar: () => void; aoApagar: () => Promise<void> }) {
  const [arquivo, setArquivo] = useState<{ blob: Blob; url: string }>();
  const [pct, setPct] = useState(0);
  const [erro, setErro] = useState("");
  const [estado, setEstado] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const trava = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    let endereco: string | undefined;
    void abrirGravacaoNuvem(video, controller.signal, n => setPct(Math.floor(100 * n / video.tamanho))).then(blob => {
      if (!controller.signal.aborted) {
        endereco = URL.createObjectURL(blob);
        setArquivo({ blob, url: endereco });
      }
    }).catch(e => { if (!controller.signal.aborted) setErro(e instanceof Error ? e.message : "Não foi possível carregar a gravação."); });
    return () => { controller.abort(); if (endereco) URL.revokeObjectURL(endereco); };
  }, [video, tentativa]);
  const baixar = async () => {
    if (!arquivo || trava.current) return;
    trava.current = true; setOcupado(true); setErro(""); setEstado("Salvando uma cópia…");
    try {
      const r = await baixarCopiaGaleria(arquivo.blob, nomeParaBaixar(video.nome, video.mime), video.mime, n => {
        setEstado("Copiando " + Math.min(99, Math.floor(n * 100 / arquivo.blob.size)) + "%…");
      });
      setEstado(r === "salva" ? "Cópia salva em Downloads." : "Cópia solicitada. Confira em Downloads.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar uma cópia.");
      setEstado("");
    } finally { trava.current = false; setOcupado(false); }
  };
  return <div className="fixed inset-0 z-[90] grid place-items-center bg-black/85 p-3" role="dialog" aria-modal="true" aria-label={video.nome}>
    <div className="w-full max-w-5xl rounded-lg bg-slate-900 p-3 text-white">
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="min-w-0 flex-1 truncate text-sm font-bold">{video.nome}</h4>
        <button type="button" className="flex items-center gap-1 rounded bg-sky-700 px-2 py-1 text-xs disabled:opacity-60"
          onClick={() => void baixar()} disabled={!arquivo || ocupado}><Download className="h-4 w-4" /> Baixar</button>
        {podeEnviarGravacoes() && <button type="button" className="rounded bg-white/10 px-2 py-1 text-xs" disabled={ocupado}
          onClick={() => { if (confirm("Apagar a cópia na nuvem em todos os aparelhos? Cópias locais serão preservadas.")) {
            setOcupado(true); void aoApagar().catch(() => { setErro("Não foi possível apagar da nuvem."); setOcupado(false); });
          } }}>Apagar da nuvem</button>}
        <button type="button" className="rounded bg-white/10 px-2 py-1 text-xs" onClick={fechar} disabled={ocupado}>Fechar</button>
      </div>
      {erro && <p className="my-1 text-xs text-amber-300" role="alert">{erro} {!arquivo && <button className="underline" type="button"
        onClick={() => { setErro(""); setPct(0); setTentativa(t => t + 1); }}>Tentar novamente</button>}</p>}
      {estado && <p className="my-1 text-xs text-sky-200" role="status">{estado}</p>}
      {arquivo ? <video playsInline controls src={arquivo.url} className="mt-2 max-h-[70vh] w-full bg-black" onError={() => setErro("Este navegador não conseguiu reproduzir o formato. Você ainda pode baixar a cópia.")} /> :
        !erro && <p role="status" className="flex items-center gap-2 p-2 text-xs"><Loader2 className="h-4 w-4 animate-spin" /> Carregando vídeo… {pct}%</p>}
    </div>
  </div>;
}
