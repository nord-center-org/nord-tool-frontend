import { useEffect, useRef, useState } from "react";
import { Bookmark, Camera, Download, FolderOpen, GraduationCap, Repeat, Trash2 } from "lucide-react";

import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import { tabelaEmPdf, type Coluna } from "@/react-app/utils/tabelaExportar";
import {
  VELOCIDADE_MAX, VELOCIDADE_MIN, adicionarMarcador, ajustarVelocidade, chaveDoArquivo, formatarTempo, guardarMarcadores, lerMarcadores,
  marcadoresEmCsv, montarTrecho, passoDoTrecho, type Marcador, type Trecho,
} from "@/react-app/utils/playerEstudo";

const COLUNAS_MARCADORES: Coluna[] = [{ titulo: "Tempo", peso: 0.8 }, { titulo: "Segundos", tipo: "numero", peso: 0.8 }, { titulo: "Nome", peso: 4 }];

/** Player de estudo (SPEC-40 E074): velocidade fina, trecho A-B, marcadores e captura de quadro, no próprio aparelho. */
export default function FerramentaPlayerEstudo() {
  const midia = useRef<HTMLVideoElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const [arquivo, setArquivo] = useState<{ url: string; nome: string; chave: string; video: boolean } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [velocidade, setVelocidade] = useState(1);
  const [pontoA, setPontoA] = useState<number | null>(null);
  const [trecho, setTrecho] = useState<Trecho | null>(null);
  const [vezes, setVezes] = useState("");
  const voltas = useRef(0);
  const [marcadores, setMarcadores] = useState<Marcador[]>([]);
  const [nomeMarcador, setNomeMarcador] = useState("");

  useEffect(() => () => { if (arquivo) URL.revokeObjectURL(arquivo.url); }, [arquivo]);
  useEffect(() => { if (midia.current) midia.current.playbackRate = velocidade; }, [velocidade, arquivo]);

  const abrir = (f: File) => {
    setErro(null); setTrecho(null); setPontoA(null); voltas.current = 0;
    const tipo = f.type.split("/")[0];
    if (tipo !== "video" && tipo !== "audio") { setErro("Escolha um arquivo de vídeo ou de áudio."); return; }
    const chave = chaveDoArquivo(f);
    setArquivo({ url: URL.createObjectURL(f), nome: f.name, chave, video: tipo === "video" });
    setMarcadores(lerMarcadores(localStorage, chave));
  };

  const mudarMarcadores = (m: Marcador[]) => { setMarcadores(m); if (arquivo) guardarMarcadores(localStorage, arquivo.chave, m); };
  const agora = () => midia.current?.currentTime ?? 0;
  const ir = (t: number) => { if (midia.current) midia.current.currentTime = Math.max(0, t); };

  const marcarTrecho = () => {
    if (pontoA === null) { setPontoA(agora()); return; }
    const n = Number(vezes);
    setTrecho(montarTrecho(pontoA, agora(), Number.isFinite(n) && n > 0 ? n : null));
    setPontoA(null); voltas.current = 0;
    if (midia.current && pontoA < agora()) ir(Math.min(pontoA, agora()));
  };

  const aoTocar = () => {
    const p = passoDoTrecho(agora(), trecho, voltas.current);
    voltas.current = p.feitas;
    if (p.voltarPara !== null) ir(p.voltarPara);
    else if (trecho && p.feitas >= (trecho.vezes ?? Infinity)) setTrecho(null);
  };

  const capturar = () => {
    const v = midia.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0);
    c.toBlob(b => { if (b && arquivo) baixarArquivo(new File([b], `${nomeDeArquivo(arquivo.nome.replace(/\.[^.]+$/, ""), "video")}-${formatarTempo(v.currentTime).replace(/:/g, "-")}.png`, { type: "image/png" })); }, "image/png");
  };

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      if (!midia.current || alvo?.closest("input, textarea, select, button")) return;
      if (e.key === " ") { e.preventDefault(); if (midia.current.paused) void midia.current.play(); else midia.current.pause(); }
      else if (e.key === "ArrowLeft") ir(agora() - 5);
      else if (e.key === "ArrowRight") ir(agora() + 5);
      else if (e.key === "[") setVelocidade(v => ajustarVelocidade(v, -0.05));
      else if (e.key === "]") setVelocidade(v => ajustarVelocidade(v, 0.05));
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  const baixarMarcadores = async (tipo: "pdf" | "xlsx" | "csv") => {
    if (!arquivo) return;
    const base = `${nomeDeArquivo(arquivo.nome.replace(/\.[^.]+$/, ""), "marcadores")}-marcadores`;
    const linhas = marcadores.map(m => [formatarTempo(m.tempo), m.tempo, m.nome]);
    if (tipo === "csv") baixarArquivo(new File([marcadoresEmCsv(marcadores)], `${base}.csv`, { type: "text/csv" }));
    else if (tipo === "pdf") baixarArquivo(new File([(await tabelaEmPdf("Marcadores", arquivo.nome, COLUNAS_MARCADORES, linhas)) as Uint8Array<ArrayBuffer>], `${base}.pdf`, { type: "application/pdf" }));
    else { const m = await import("@/react-app/utils/tabelaXlsx"); baixarArquivo(new File([m.tabelaEmXlsx("Marcadores", `Marcadores de ${arquivo.nome}`, COLUNAS_MARCADORES, linhas)], `${base}.xlsx`, { type: m.XLSX_MIME })); }
  };
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><GraduationCap className="h-5 w-5 text-blue-600" />Player de estudo</h1>
        <input ref={entrada} type="file" accept="video/*,audio/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) abrir(f); }} />
        <button type="button" onClick={() => entrada.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
          <FolderOpen className="h-4 w-4" />Abrir vídeo ou áudio
        </button>
      </div>
      <p className="text-xs text-slate-500">O arquivo toca aqui mesmo, sem sair do aparelho. Atalhos: espaço toca e pausa, ← e → andam 5 s, [ e ] mudam a velocidade.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {arquivo && (
        <div className="grid gap-3 lg:grid-cols-[1fr_18rem]">
          <div className="flex flex-col gap-2">
            <p className="truncate text-sm font-bold text-slate-700">{arquivo.nome}</p>
            <video ref={midia} src={arquivo.url} controls onTimeUpdate={aoTocar} className={`w-full rounded-2xl bg-black ${arquivo.video ? "max-h-[60vh]" : "h-14"}`}
              onError={() => setErro("O navegador não consegue tocar este formato. Converta para MP4 ou MP3 e abra de novo.")} />
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                Velocidade {velocidade.toFixed(2).replace(".", ",")}x
                <input type="range" min={VELOCIDADE_MIN} max={VELOCIDADE_MAX} step={0.05} value={velocidade} onChange={e => setVelocidade(ajustarVelocidade(Number(e.target.value), 0))} />
              </label>
              <button type="button" className={botao} onClick={() => setVelocidade(1)}>1x</button>
              {arquivo.video && <button type="button" className={botao} onClick={capturar}><Camera className="h-4 w-4" />Capturar quadro</button>}
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
              <Repeat className="h-4 w-4 text-blue-600" aria-hidden />
              <button type="button" className={`${botao} ${pontoA !== null ? "bg-blue-600 text-white" : ""}`} onClick={marcarTrecho}>
                {pontoA === null ? "Marcar início (A)" : `Marcar fim (B) · A em ${formatarTempo(pontoA)}`}
              </button>
              <label className="flex items-center gap-1 text-slate-600">Repetir <input value={vezes} onChange={e => setVezes(e.target.value.replace(/\D/g, ""))} placeholder="sem fim" inputMode="numeric" className="w-16 rounded-lg border border-slate-200 px-2 py-1" /> vezes</label>
              {trecho && <span role="status" className="font-bold text-slate-700">Repetindo {formatarTempo(trecho.a)} a {formatarTempo(trecho.b)}{trecho.vezes ? `, ${trecho.vezes} vezes` : ""}</span>}
              {trecho && <button type="button" className={botao} onClick={() => setTrecho(null)}>Parar de repetir</button>}
            </div>
          </div>
          <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
            <h2 className="flex items-center gap-2 font-bold text-slate-700"><Bookmark className="h-4 w-4 text-blue-600" aria-hidden />Marcadores ({marcadores.length})</h2>
            <form className="mt-2 flex gap-1" onSubmit={e => { e.preventDefault(); mudarMarcadores(adicionarMarcador(marcadores, agora(), nomeMarcador)); setNomeMarcador(""); }}>
              <input value={nomeMarcador} onChange={e => setNomeMarcador(e.target.value.slice(0, 80))} placeholder="Nome do marcador" className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs" />
              <button type="submit" className={botao}>Marcar</button>
            </form>
            <ul className="mt-2 max-h-[45vh] space-y-1 overflow-y-auto">
              {marcadores.map(m => (
                <li key={m.tempo} className="flex items-center gap-2 text-xs">
                  <button type="button" onClick={() => ir(m.tempo)} className="font-mono text-blue-700">{formatarTempo(m.tempo)}</button>
                  <span className="truncate text-slate-700">{m.nome}</span>
                  <button type="button" className="ml-auto text-slate-400 hover:text-red-600" aria-label={`Apagar ${m.nome}`} onClick={() => mudarMarcadores(marcadores.filter(x => x !== m))}><Trash2 className="h-3.5 w-3.5" /></button>
                </li>
              ))}
            </ul>
            {marcadores.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(["pdf", "xlsx", "csv"] as const).map(t => (
                  <button key={t} type="button" className={botao} onClick={() => void baixarMarcadores(t)}><Download className="h-4 w-4" />{t.toUpperCase()}</button>
                ))}
              </div>
            )}
            <p className="mt-2 text-xs text-slate-400">Os marcadores ficam guardados só neste aparelho e voltam quando você abre o mesmo arquivo.</p>
          </section>
        </div>
      )}
    </div>
  );
}
