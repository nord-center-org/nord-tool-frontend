import { useEffect, useMemo, useRef, useState } from "react";
import { Captions, CirclePlay, FolderOpen, ListVideo, Repeat, SkipForward } from "lucide-react";

import { decodificar, detectar } from "@/react-app/utils/editorCodigo";
import { chaveDoArquivo, formatarTempo } from "@/react-app/utils/playerEstudo";
import {
  VELOCIDADES, falasEm, guardarPosicao, lerLegenda, lerPosicao, montarLista, proximo, tipoDoArquivo, tocaNoNavegador, type Legenda,
} from "@/react-app/utils/playerMidia";

type Item = { midia: File; legenda: File | null };
const LIMITE_LEGENDA = 2 * 1024 * 1024;

async function abrirLegenda(f: File): Promise<Legenda[]> {
  if (f.size > LIMITE_LEGENDA) throw new Error("A legenda passa de 2 MB.");
  const bytes = new Uint8Array(await f.arrayBuffer());
  const lidas = lerLegenda(decodificar(bytes, detectar(bytes)));
  if (!lidas.length) throw new Error(`${f.name} não tem falas com tempo em SRT ou VTT.`);
  return lidas;
}

/** Player de mídia (SPEC-40 E072, parte 1): lista, legendas SRT e VTT, velocidade e continuar de onde parou. */
export default function FerramentaPlayerMidia() {
  const midia = useRef<HTMLVideoElement>(null);
  const entradaArquivos = useRef<HTMLInputElement>(null);
  const entradaPasta = useRef<HTMLInputElement>(null);
  const entradaLegenda = useRef<HTMLInputElement>(null);
  const [lista, setLista] = useState<Item[]>([]);
  const [atual, setAtual] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [legendas, setLegendas] = useState<Legenda[]>([]);
  const [atraso, setAtraso] = useState(0);
  const [tamanho, setTamanho] = useState(22);
  const [velocidade, setVelocidade] = useState(1);
  const [repetirLista, setRepetirLista] = useState(false);
  const [instante, setInstante] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const [continuar, setContinuar] = useState<number | null>(null);
  const ultimo = useRef({ t: 0, duracao: 0 });
  const item = lista[atual] ?? null;
  const video = item ? tipoDoArquivo(item.midia.name, item.midia.type) === "video" : false;

  useEffect(() => {
    ultimo.current = { t: 0, duracao: 0 };
    setAviso(null); setContinuar(null); setLegendas([]); setAtraso(0); setInstante(0);
    if (!item) { setUrl(null); return; }
    const v = document.createElement("video");
    if (tocaNoNavegador(item.midia.name, item.midia.type, m => v.canPlayType(m)) === "nao") {
      setUrl(null);
      setAviso(`${item.midia.name} está num formato que o navegador não toca. Esse formato vai tocar no Exe quando o motor de mídia chegar; por enquanto, converta para MP4 ou MP3.`);
      return;
    }
    const u = URL.createObjectURL(item.midia);
    setUrl(u);
    if (item.legenda) abrirLegenda(item.legenda).then(setLegendas, (e: Error) => setAviso(e.message));
    return () => URL.revokeObjectURL(u);
  }, [item]);

  useEffect(() => { if (midia.current) midia.current.playbackRate = velocidade; }, [velocidade, url]);

  const falas = useMemo(() => falasEm(legendas, instante, atraso), [legendas, instante, atraso]);

  const abrir = (arquivos: File[]) => {
    const l = montarLista(arquivos);
    if (!l.length) { setAviso("Nenhum vídeo ou áudio entre os arquivos escolhidos."); return; }
    setLista(l); setAtual(0);
  };

  const guardar = () => { if (item && ultimo.current.duracao > 0) guardarPosicao(localStorage, chaveDoArquivo(item.midia), ultimo.current.t, ultimo.current.duracao); };
  const trocar = (i: number) => { guardar(); setAtual(i); };
  const aoCarregar = () => {
    const v = midia.current;
    if (!v || !item) return;
    v.playbackRate = velocidade;
    setContinuar(lerPosicao(localStorage, chaveDoArquivo(item.midia), v.duration));
  };
  const aoTerminar = () => {
    if (item) guardarPosicao(localStorage, chaveDoArquivo(item.midia), 0, 0);
    const n = proximo(lista.length, atual, repetirLista);
    if (n !== null) setAtual(n);
  };

  const guardarAgora = useRef(guardar);
  useEffect(() => { guardarAgora.current = guardar; });
  useEffect(() => {
    const sair = () => guardarAgora.current();
    window.addEventListener("pagehide", sair);
    return () => { window.removeEventListener("pagehide", sair); sair(); };
  }, []);

  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  const escolher = (e: React.ChangeEvent<HTMLInputElement>) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; if (f.length) abrir(f); };
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><CirclePlay className="h-5 w-5 text-blue-600" />Player de mídia</h1>
        <input ref={entradaArquivos} type="file" multiple accept="video/*,audio/*,.srt,.vtt,.mkv,.avi,.wmv,.flv,.wma" className="hidden" onChange={escolher} />
        <input ref={entradaPasta} type="file" className="hidden" onChange={escolher} {...{ webkitdirectory: "" }} />
        <button type="button" onClick={() => entradaArquivos.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
          <FolderOpen className="h-4 w-4" />Abrir arquivos
        </button>
        <button type="button" className={botao} onClick={() => entradaPasta.current?.click()}><ListVideo className="h-4 w-4" />Abrir pasta</button>
      </div>
      <p className="text-xs text-slate-500">Toca vídeo e áudio do aparelho, sem enviar nada. Abra junto um .srt ou .vtt de mesmo nome e a legenda entra sozinha.</p>
      {aviso && <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      {item && (
        <div className="grid gap-3 lg:grid-cols-[1fr_18rem]">
          <div className="flex flex-col gap-2">
            <p className="truncate text-sm font-bold text-slate-700">{item.midia.name}</p>
            {url && (
              <div className="relative">
                <video ref={midia} src={url} controls autoPlay onLoadedMetadata={aoCarregar} onEnded={aoTerminar} onPause={guardar}
                  onTimeUpdate={e => { const v = e.currentTarget; ultimo.current = { t: v.currentTime, duracao: v.duration }; setInstante(v.currentTime); }}
                  onError={() => setAviso("O navegador não conseguiu tocar este arquivo. Converta para MP4 ou MP3 e abra de novo.")}
                  className={`w-full rounded-2xl bg-black ${video ? "max-h-[65vh]" : "h-14"}`} />
                {falas.length > 0 && (
                  <div aria-live="polite" className={`pointer-events-none ${video ? "absolute inset-x-0 bottom-14" : "mt-2"} flex justify-center px-4`}>
                    <p style={{ fontSize: tamanho }} className="whitespace-pre-line rounded-lg bg-black/70 px-3 py-1 text-center font-semibold text-white">{falas.join("\n")}</p>
                  </div>
                )}
              </div>
            )}
            {continuar !== null && (
              <div role="status" className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-800">
                Você parou em {formatarTempo(continuar)}.
                <button type="button" className={botao} onClick={() => { if (midia.current) midia.current.currentTime = continuar; setContinuar(null); }}>Continuar</button>
                <button type="button" className={botao} onClick={() => setContinuar(null)}>Do começo</button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1 font-bold text-slate-700">Velocidade
                <select value={velocidade} onChange={e => setVelocidade(Number(e.target.value))} className="rounded-lg border border-slate-200 px-2 py-1">
                  {VELOCIDADES.map(v => <option key={v} value={v}>{String(v).replace(".", ",")}x</option>)}
                </select>
              </label>
              <label className="flex items-center gap-1 text-slate-700"><input type="checkbox" checked={repetirLista} onChange={e => setRepetirLista(e.target.checked)} /><Repeat className="h-3.5 w-3.5" />Repetir a lista</label>
              <button type="button" className={botao} disabled={proximo(lista.length, atual, repetirLista) === null} onClick={() => { const n = proximo(lista.length, atual, repetirLista); if (n !== null) trocar(n); }}><SkipForward className="h-4 w-4" />Próximo</button>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
              <Captions className="h-4 w-4 text-blue-600" aria-hidden />
              <input ref={entradaLegenda} type="file" accept=".srt,.vtt" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { setAviso(null); abrirLegenda(f).then(l => { setLegendas(l); setAtraso(0); }, (x: Error) => setAviso(x.message)); } }} />
              <button type="button" className={botao} onClick={() => entradaLegenda.current?.click()}>{legendas.length ? `Legenda: ${legendas.length} falas` : "Abrir legenda"}</button>
              {legendas.length > 0 && <>
                <span className="text-slate-600">Atraso {atraso.toFixed(1).replace(".", ",")} s</span>
                <button type="button" className={botao} onClick={() => setAtraso(a => Math.round((a - 0.1) * 10) / 10)} aria-label="Adiantar a legenda">−0,1</button>
                <button type="button" className={botao} onClick={() => setAtraso(a => Math.round((a + 0.1) * 10) / 10)} aria-label="Atrasar a legenda">+0,1</button>
                <label className="flex items-center gap-1 text-slate-600">Tamanho <input type="range" min={14} max={40} value={tamanho} onChange={e => setTamanho(Number(e.target.value))} /></label>
                <button type="button" className={botao} onClick={() => setLegendas([])}>Tirar legenda</button>
              </>}
            </div>
          </div>
          <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
            <h2 className="flex items-center gap-2 font-bold text-slate-700"><ListVideo className="h-4 w-4 text-blue-600" aria-hidden />Lista ({lista.length})</h2>
            <ol className="mt-2 max-h-[55vh] space-y-1 overflow-y-auto">
              {lista.map((x, i) => (
                <li key={`${x.midia.name}-${i}`}>
                  <button type="button" onClick={() => trocar(i)} aria-current={i === atual} className={`w-full truncate rounded-lg px-2 py-1 text-left text-xs ${i === atual ? "bg-blue-600 font-bold text-white" : "text-slate-700 hover:bg-slate-100"}`}>
                    {i + 1}. {x.midia.name}{x.legenda ? " · legenda" : ""}
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-slate-400">O ponto em que você parou fica guardado só neste aparelho.</p>
          </section>
        </div>
      )}
    </div>
  );
}
