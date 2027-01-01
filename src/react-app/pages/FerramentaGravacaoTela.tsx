import { useEffect, useRef, useState } from "react";
import { Circle, Download, Film, Square, Video } from "lucide-react";

import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import { formatoDeGravacao } from "@/react-app/utils/drumcamAoVivo";
import { completarDuracaoWebm } from "@/react-app/utils/duracaoWebm";
import { indexar, montarGif } from "@/react-app/utils/gif";
import {
  LIMITE_SEGUNDOS, QUADROS_POR_SEGUNDO_GIF, atrasoDoGif, nomeDaGravacao, relogio, restante, tamanhoDoGif, type Formato,
} from "@/react-app/utils/gravacaoTela";

interface Resultado { url: string; arquivo: File; gif: boolean }

/** Gravação curta da tela em MP4 (ou WebM) ou GIF (SPEC-40 E041), no próprio aparelho, sem enviar nada. */
export default function FerramentaGravacaoTela() {
  const [formato, setFormato] = useState<Formato>("video");
  const [comAudio, setComAudio] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [montando, setMontando] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const parar = useRef<() => void>(() => {});

  useEffect(() => () => { if (resultado) URL.revokeObjectURL(resultado.url); }, [resultado]);
  useEffect(() => () => parar.current(), []);
  useEffect(() => { if (gravando && restante(formato, segundos) === 0) parar.current(); }, [gravando, formato, segundos]);

  const entregar = (blob: Blob, ext: string) => {
    const arquivo = new File([blob], nomeDaGravacao(new Date(), ext), { type: blob.type });
    setResultado({ url: URL.createObjectURL(arquivo), arquivo, gif: ext === "gif" });
  };

  const gravar = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) { setAviso("Este aparelho não deixa gravar a tela daqui. No Windows, use o NordTool no Exe ou no Chrome."); return; }
    setAviso(null); setResultado(null);
    let fluxo: MediaStream;
    try { fluxo = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: formato === "video" && comAudio }); }
    catch (e) { if (!(e instanceof DOMException && e.name === "NotAllowedError")) setAviso("Não consegui começar a gravação."); return; }
    const inicio = performance.now();
    const relogioId = window.setInterval(() => setSegundos((performance.now() - inicio) / 1000), 250);
    let encerrado = false;
    const encerrar = (depois: () => void) => {
      if (encerrado) return;
      encerrado = true; window.clearInterval(relogioId); fluxo.getTracks().forEach(t => t.stop()); setGravando(false); depois();
    };
    setSegundos(0); setGravando(true);

    if (formato === "video") {
      const { mime, ext } = formatoDeGravacao(m => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(fluxo, { mimeType: mime || undefined, videoBitsPerSecond: 6_000_000 });
      const partes: Blob[] = [];
      rec.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
      rec.onstop = () => {
        const bruto = new Blob(partes, { type: (rec.mimeType || mime || `video/${ext}`).split(";")[0] });
        const dur = (performance.now() - inicio) / 1000;
        void (ext === "webm" ? completarDuracaoWebm(bruto, dur).catch(() => bruto) : Promise.resolve(bruto)).then(b => entregar(b, ext));
      };
      parar.current = () => encerrar(() => { if (rec.state !== "inactive") rec.stop(); });
      fluxo.getVideoTracks()[0]?.addEventListener("ended", () => parar.current());
      rec.start(1000);
      return;
    }

    const v = document.createElement("video");
    v.srcObject = fluxo; v.muted = true;
    await v.play().catch(() => undefined);
    const { w, h } = tamanhoDoGif(v.videoWidth, v.videoHeight);
    const tela = document.createElement("canvas");
    tela.width = w; tela.height = h;
    const ctx = tela.getContext("2d", { willReadFrequently: true });
    const quadros: Uint8Array[] = [];
    const pegarId = window.setInterval(() => {
      if (!ctx || !w) return;
      ctx.drawImage(v, 0, 0, w, h);
      quadros.push(indexar(ctx.getImageData(0, 0, w, h).data));
    }, 1000 / QUADROS_POR_SEGUNDO_GIF);
    parar.current = () => encerrar(() => {
      window.clearInterval(pegarId);
      if (!quadros.length) { setAviso("A gravação terminou antes do primeiro quadro."); return; }
      setMontando(true);
      window.setTimeout(() => { entregar(montarGif(w, h, quadros, atrasoDoGif()), "gif"); setMontando(false); }, 30);
    });
    fluxo.getVideoTracks()[0]?.addEventListener("ended", () => parar.current());
  };

  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Video className="h-5 w-5 text-blue-600" />Gravação de tela</h1>
      <p className="text-xs text-slate-500">Grava a tela, uma janela ou uma aba por pouco tempo. O vídeo fica no aparelho até você baixar. Vídeo vai até {relogio(LIMITE_SEGUNDOS.video)}, GIF até {LIMITE_SEGUNDOS.gif} s.</p>
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
        {(["video", "gif"] as const).map(f => (
          <button key={f} type="button" disabled={gravando} aria-pressed={formato === f} onClick={() => setFormato(f)} className={`${botao} ${formato === f ? "border-blue-600 bg-blue-600 text-white" : ""}`}>
            {f === "video" ? <Video className="h-4 w-4" /> : <Film className="h-4 w-4" />}{f === "video" ? "Vídeo (MP4)" : "GIF"}
          </button>
        ))}
        {formato === "video" && (
          <label className="flex items-center gap-1.5 text-slate-700"><input type="checkbox" disabled={gravando} checked={comAudio} onChange={e => setComAudio(e.target.checked)} />Com o som da tela ou da aba</label>
        )}
        {!gravando ? (
          <button type="button" disabled={montando} onClick={() => void gravar()} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 font-bold text-white hover:bg-red-700 disabled:opacity-40">
            <Circle className="h-4 w-4 fill-current" />Gravar
          </button>
        ) : (
          <button type="button" onClick={() => parar.current()} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 font-bold text-white">
            <Square className="h-4 w-4 fill-current" />Parar · {relogio(segundos)} (faltam {relogio(restante(formato, segundos))})
          </button>
        )}
      </div>
      {montando && <p role="status" className="text-sm text-slate-600">Montando o GIF…</p>}
      {aviso && <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      {resultado && (
        <div className="flex flex-col gap-2">
          {resultado.gif ? <img src={resultado.url} alt="Prévia do GIF gravado" className="max-h-[60vh] self-start rounded-xl border border-slate-200" />
            : <video src={resultado.url} controls className="max-h-[60vh] rounded-2xl bg-black" />}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={botao} onClick={() => baixarArquivo(resultado.arquivo)}><Download className="h-4 w-4" />Baixar {resultado.arquivo.name.split(".").pop()?.toUpperCase()}</button>
            <span className="text-xs text-slate-400">{(resultado.arquivo.size / 1024 / 1024).toFixed(1).replace(".", ",")} MB</span>
            {!resultado.gif && resultado.arquivo.name.endsWith(".webm") && <span className="text-xs text-slate-500">Este aparelho não grava em MP4, então o vídeo saiu em WebM, que abre no navegador e no VLC.</span>}
          </div>
        </div>
      )}
    </div>
  );
}
