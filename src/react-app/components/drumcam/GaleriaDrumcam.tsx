import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Clapperboard, Download, Eye, Film, Image as ImageIcon, Layers, Loader2, Pencil, Trash2, X } from "lucide-react";
import { duracaoTexto, nomeParaBaixar, tamanhoTexto } from "@/react-app/utils/drumcamAoVivo";
import { videoSignificativamenteMaisCurto } from "@/react-app/utils/duracaoWebm";
import { baixarCopiaGaleria } from "@/react-app/utils/exportarGaleria";
import { aoMudarGaleria, galeria, type ItemGaleria } from "./armazenamento";
import { BotaoIcone, Painel } from "./ui";

import GravacoesNaNuvem from "./GravacoesNaNuvem";

const EditorVideo = lazy(() => import("./editor/EditorVideo"));

const ORIGENS: Record<ItemGaleria["origem"], string> = { estudio: "Estúdio", montagem: "Alta qualidade", movimento: "Movimento", foto: "Foto", clipe: "Clipe", edicao: "Editado" };
type Filtro = "todos" | "video" | "foto" | "movimento";

/**
 * Galeria do Estúdio: originais neste aparelho e vídeos finalizados disponíveis na conta.
 * Dá para renomear, baixar e apagar. v7: clicar abre só a prévia (com Editar, Renomear, Baixar e Apagar); a claquete abre o editor direto.
 */
export default function GaleriaDrumcam({ abrir, aoAbrir }: { abrir?: string | null; aoAbrir?: () => void }) {
  const [itens, setItens] = useState<ItemGaleria[]>([]);
  const [erroGaleria, setErroGaleria] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [aberto, setAberto] = useState<ItemGaleria | null>(null);
  const [editando, setEditando] = useState<ItemGaleria | null>(null);
  const [espaco, setEspaco] = useState<{ usado: number; total: number } | null>(null);

  useEffect(() => {
    let pedidoAtual = 0;
    const carregar = () => {
      const pedido = ++pedidoAtual;
      void galeria.listar().then(lista => { if (pedido === pedidoAtual) { setItens(lista); setErroGaleria(false); } }).catch(() => { if (pedido === pedidoAtual) setErroGaleria(true); });
      void navigator.storage?.estimate?.().then(e => setEspaco({ usado: e.usage ?? 0, total: e.quota ?? 0 })).catch(() => undefined);
    };
    carregar();
    const sair = aoMudarGaleria(carregar);
    return () => { pedidoAtual++; sair(); };
  }, [tentativa]);
  useEffect(() => { if (abrir) { const i = itens.find(x => x.id === abrir); if (i) { setAberto(i); aoAbrir?.(); } } }, [abrir, itens, aoAbrir]);

  const lista = useMemo(() => itens.filter(i => filtro === "todos" || (filtro === "movimento" ? i.origem === "movimento" : i.tipo === filtro)), [itens, filtro]);

  return (
    <Painel titulo="Galeria" acoes={espaco ? <span className="text-[10px] text-slate-500">{tamanhoTexto(espaco.usado)} usados neste aparelho</span> : undefined} corpo="p-2">
      <div className="mb-2 flex flex-wrap gap-1">
        {([["todos", "Tudo"], ["video", "Vídeos"], ["foto", "Fotos"], ["movimento", "Movimento"]] as const).map(([f, r]) => (
          <button key={f} type="button" onClick={() => setFiltro(f)} aria-pressed={filtro === f}
            className={`rounded-md px-2.5 py-1 text-xs font-bold ${filtro === f ? "bg-sky-600 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}>{r}</button>
        ))}
      </div>
      {erroGaleria && <p role="alert" className="mb-2 rounded bg-amber-900/35 p-2 text-xs text-amber-200">Não foi possível ler a Galeria deste aparelho. Não limpe os dados do app. <button type="button" onClick={() => setTentativa(n => n + 1)} className="font-bold underline">Tentar novamente</button></p>}
      {lista.length === 0 && erroGaleria ? null : lista.length === 0 ? (
        <p className="grid h-40 place-items-center text-center text-sm text-slate-500">Nada por aqui ainda. As gravações do Estúdio, as fotos e os clipes do Monitoramento aparecem aqui.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          {lista.map(i => (
            <li key={i.id} className="relative">
              <button type="button" onClick={() => setAberto(i)} title={i.tipo === "video" ? "Assistir (Editar, Baixar e Apagar ficam lá)" : "Ver a foto"} aria-label={i.tipo === "video" ? `Assistir ${i.nome}` : `Ver ${i.nome}`}
                className="group block w-full overflow-hidden rounded-md bg-black/30 text-left ring-1 ring-white/10 hover:ring-sky-500">
                <span className="relative block aspect-video bg-black">
                  {i.miniatura ? <img src={i.miniatura} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-slate-600">{i.tipo === "foto" ? <ImageIcon className="h-6 w-6" /> : <Film className="h-6 w-6" />}</span>}
                  {i.tipo === "video" && <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100"><span className="flex items-center gap-1 rounded bg-black/70 px-2 py-1 text-xs font-bold text-white"><Eye className="h-4 w-4" />Assistir</span></span>}
                  {i.multicam && <span className="absolute bottom-1 left-1 flex items-center gap-0.5 rounded bg-black/70 px-1 text-[10px] font-semibold text-sky-200" title="Tem o vídeo de cada câmera: dá para refazer o layout e a mixagem"><Layers className="h-3 w-3" />{i.multicam.faixas.length} câm.</span>}
                  {i.duracao ? <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 font-mono text-[10px] text-white">{duracaoTexto(i.duracao)}</span> : null}
                  <span className="absolute left-1 top-1 rounded bg-black/70 px-1 text-[10px] font-semibold text-slate-200">{ORIGENS[i.origem]}</span>
                </span>
                <span className="block truncate px-1.5 py-1 pr-8 text-[11px] text-slate-300" title={i.nome}>{i.nome}</span>
              </button>
              {i.tipo === "video" && (
                <button type="button" onClick={() => setEditando(i)} aria-label={`Editar ${i.nome}`} title="Abrir no editor"
                  className="absolute bottom-0.5 right-0.5 rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"><Clapperboard className="h-4 w-4" /></button>
              )}
            </li>
          ))}
        </ul>
      )}
      {(filtro === "todos" || filtro === "video") && <GravacoesNaNuvem locais={itens} />}
      {aberto && <Visualizador item={aberto} fechar={() => setAberto(null)} editar={aberto.tipo === "video" ? () => { setEditando(aberto); setAberto(null); } : undefined} />}
      {editando && (
        <Suspense fallback={<div className="fixed inset-0 z-[95] grid place-items-center bg-[#0f1115] text-sm text-slate-400"><span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Abrindo o editor…</span></div>}>
          <EditorVideo key={editando.id} item={editando} fechar={() => setEditando(null)} />
        </Suspense>
      )}
    </Painel>
  );
}

/** Assistir (ou ver a foto) aqui mesmo, sem baixar. */
function Visualizador({ item, fechar, editar }: { item: ItemGaleria; fechar: () => void; editar?: () => void }) {
  // O endereço nasce e morre no mesmo efeito (no modo estrito do React, um useMemo seria revogado e o vídeo não tocaria).
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(item.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [item.blob]);
  const [duracaoLida, setDuracaoLida] = useState<number>(NaN);
  const curto = videoSignificativamenteMaisCurto(item.duracao, duracaoLida);
  const [nome, setNome] = useState(item.nome);
  const [editando, setEditando] = useState(false);
  const ocupado = useRef(false);
  const [copia, setCopia] = useState<{ texto: string; erro?: boolean } | null>(null);
  const [percentual, setPercentual] = useState<number | null>(null);
  const apagar = async () => {
    if (ocupado.current || !confirm(`Apagar "${nome}" deste aparelho?`)) return;
    ocupado.current = true;
    try { await galeria.apagar(item.id); fechar(); }
    catch { setCopia({ erro: true, texto: "Não foi possível apagar. O vídeo e as faixas foram preservados." }); }
    finally { ocupado.current = false; }
  };
  const baixar = async () => {
    if (ocupado.current) return;
    ocupado.current = true;
    setCopia(null);
    setPercentual(0);
    try {
      const tipo = item.blob.type || item.mime;
      const resultado = await baixarCopiaGaleria(item.blob, nomeParaBaixar(item.nome, tipo), tipo, n => setPercentual(Math.min(99, Math.floor(100 * n / item.blob.size))));
      setCopia({ texto: resultado === "salva" ? "Cópia salva em Downloads. O original continua na Galeria." :
        resultado === "enviada" ? "Cópia enviada ao Android. Aguarde o aviso do app e confira em Downloads; o original continua na Galeria." :
        "Download solicitado. Confira a lista de downloads do navegador; o original continua na Galeria." });
    } catch (erro) {
      setCopia({ erro: true, texto: `Não foi possível baixar a cópia. O original não foi alterado. ${erro instanceof Error ? erro.message : ""}` });
    } finally {
      ocupado.current = false;
      setPercentual(null);
    }
  };
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !ocupado.current) fechar(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [fechar]);
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-3" role="dialog" aria-modal aria-label={item.nome} onClick={() => { if (!ocupado.current) fechar(); }}>
      <div className="w-full max-w-5xl rounded-lg bg-[#181b22] p-2 ring-1 ring-white/10" onClick={e => e.stopPropagation()}>
        <div className="mb-2 flex items-center gap-1.5">
          {editando ? (
            <input value={nome} onChange={e => setNome(e.target.value)} autoFocus aria-label="Nome" className="min-w-0 flex-1 rounded bg-black/40 px-2 py-1 text-sm text-white"
              onKeyDown={e => { if (e.key === "Enter") { void galeria.renomear(item.id, nome); setEditando(false); } }} />
          ) : <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{nome}</p>}
          <span className="hidden text-[11px] text-slate-400 sm:inline">{tamanhoTexto(item.tamanho)} · {new Date(item.criadoEm).toLocaleString("pt-BR")}</span>
          {editar && <button type="button" onClick={editar} className="inline-flex h-8 items-center gap-1 rounded-md bg-white/10 px-2 text-xs font-bold text-white hover:bg-white/20"><Clapperboard className="h-4 w-4" />Editar</button>}
          <BotaoIcone rotulo="Renomear" onClick={() => { if (editando) void galeria.renomear(item.id, nome); setEditando(e => !e); }}><Pencil className="h-4 w-4" /></BotaoIcone>
          <button type="button" onClick={() => void baixar()} disabled={percentual !== null} title="Baixar" aria-label={curto ? "Baixar cópia parcial" : "Baixar"} data-baixar-galeria
            className="inline-flex h-8 items-center gap-1 rounded-md bg-sky-600 px-2 text-xs font-bold text-white hover:bg-sky-500"><Download className="h-4 w-4" />{percentual === null ? (curto ? "Baixar parcial" : "Baixar") : `Copiando ${percentual}%`}</button>
          <BotaoIcone rotulo="Apagar" onClick={() => void apagar()}><Trash2 className="h-4 w-4" /></BotaoIcone>
          <BotaoIcone rotulo="Fechar" onClick={() => { if (!ocupado.current) fechar(); }}><X className="h-4 w-4" /></BotaoIcone>
        </div>
        {percentual !== null && <p role="status" className="px-2 pb-2 text-xs text-sky-200">Copiando para Downloads… {percentual}%</p>}
        {copia && <p role={copia.erro ? "alert" : "status"} className={`px-2 pb-2 text-xs ${copia.erro ? "text-amber-200" : "text-sky-200"}`}>{copia.texto}</p>}
        {curto && <p role="alert" className="px-2 pb-2 text-xs text-amber-200">O arquivo abriu com {duracaoTexto(duracaoLida)}, mas a Galeria esperava {duracaoTexto(item.duracao ?? 0)}. A cópia pode estar incompleta; confira antes de compartilhar.</p>}
        {!url ? null : item.tipo === "video"
          ? <video src={url} onDurationChange={e => setDuracaoLida(e.currentTarget.duration)} controls autoPlay playsInline className="max-h-[75vh] w-full rounded bg-black" />
          : <img src={url} alt={nome} className="mx-auto max-h-[75vh] rounded" />}
      </div>
    </div>
  );
}
