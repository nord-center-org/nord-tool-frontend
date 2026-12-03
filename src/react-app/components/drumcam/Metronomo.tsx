import { useEffect, useMemo, useRef, useState } from "react";
import { Deslizador, Painel } from "./ui";
import { Compositor } from "./compositor";

type Compasso = "4/4" | "3/4" | "6/8";

/** Click agendado no mesmo AudioContext do mixer, com lookahead para manter a batida estável. */
export default function Metronomo({ comp, bpmAuto, ouvir = false }: { comp: Compositor; bpmAuto?: number; ouvir?: boolean }) {
  const saidas = useMemo(() => comp.metronomo(), [comp]);
  const [ligado, setLigado] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [compasso, setCompasso] = useState<Compasso>("4/4");
  const [volume, setVolume] = useState(0.35);
  const [gravarClique, setGravarClique] = useState(true);
  const [batida, setBatida] = useState(0);
  const [streamMic, setStreamMic] = useState<MediaStream | null>(null);
  const [erroMic, setErroMic] = useState<string | null>(null);
  const ultimoAtaque = useRef(0);
  const ataques = useRef<number[]>([]);

  useEffect(() => {
    if (typeof bpmAuto === "number" && Number.isFinite(bpmAuto)) setBpm(Math.max(40, Math.min(240, Math.round(bpmAuto))));
  }, [bpmAuto]);

  useEffect(() => {
    saidas.gravacao.gain.value = gravarClique ? volume : 0;
    saidas.alto.gain.value = ouvir ? 0 : volume;
  }, [saidas, volume, gravarClique, ouvir]);

  useEffect(() => { saidas.gravarTrilha(ligado && gravarClique); }, [saidas, ligado, gravarClique]);
  useEffect(() => () => saidas.gravarTrilha(false), [saidas]);

  useEffect(() => {
    if (!ligado) return;
    void comp.audio.resume();
    const subdivisoes = compasso === "6/8" ? 6 : Number(compasso[0]);
    const intervalo = compasso === "6/8" ? 60 / bpm / 2 : 60 / bpm;
    let proximo = comp.audio.currentTime + 0.05;
    let n = 0;
    const agendar = () => {
      const ate = comp.audio.currentTime + 0.15;
      while (proximo < ate) {
        const acento = n % subdivisoes === 0 || (compasso === "6/8" && n % 3 === 0);
        const osc = comp.audio.createOscillator();
        const ganho = comp.audio.createGain();
        osc.frequency.value = acento ? 1500 : 950;
        ganho.gain.setValueAtTime(0.0001, proximo);
        ganho.gain.exponentialRampToValueAtTime(acento ? 0.8 : 0.45, proximo + 0.003);
        ganho.gain.exponentialRampToValueAtTime(0.0001, proximo + 0.045);
        osc.connect(ganho).connect(saidas.alto);
        if (gravarClique) osc.connect(saidas.isolado);
        if (gravarClique) {
          const rec = comp.audio.createGain();
          rec.gain.value = 1;
          osc.connect(rec).connect(saidas.gravacao);
          rec.gain.setValueAtTime(volume, proximo);
        }
        osc.start(proximo);
        osc.stop(proximo + 0.05);
        const batidaAtual = n % subdivisoes;
        window.setTimeout(() => setBatida(batidaAtual + 1), Math.max(0, (proximo - comp.audio.currentTime) * 1000));
        proximo += intervalo;
        n++;
      }
    };
    const timer = window.setInterval(agendar, 25);
    agendar();
    return () => window.clearInterval(timer);
  }, [ligado, bpm, compasso, comp, saidas, gravarClique, volume]);

  useEffect(() => {
    if (!streamMic) return;
    const analyser = comp.audio.createAnalyser();
    analyser.fftSize = 1024;
    const fonte = comp.audio.createMediaStreamSource(streamMic);
    fonte.connect(analyser);
    const dados = new Float32Array(analyser.fftSize);
    let quadro = 0, anterior = 0;
    const ler = () => {
      analyser.getFloatTimeDomainData(dados);
      let energia = 0;
      for (const amostra of dados) energia += amostra * amostra;
      const rms = Math.sqrt(energia / dados.length), agora = performance.now();
      if (rms > 0.025 && rms > anterior * 1.35 && agora - ultimoAtaque.current > 250) {
        if (ultimoAtaque.current) {
          const delta = agora - ultimoAtaque.current;
          if (delta >= 250 && delta <= 1500) {
            ataques.current = [...ataques.current.slice(-7), delta];
            const ordenados = [...ataques.current].sort((a, b) => a - b);
            const mediana = ordenados[Math.floor(ordenados.length / 2)];
            setBpm(Math.max(40, Math.min(240, Math.round(60_000 / mediana))));
          }
        }
        ultimoAtaque.current = agora;
      }
      anterior = rms;
      quadro = requestAnimationFrame(ler);
    };
    quadro = requestAnimationFrame(ler);
    return () => { cancelAnimationFrame(quadro); fonte.disconnect(); analyser.disconnect(); };
  }, [streamMic, comp]);

  useEffect(() => () => streamMic?.getTracks().forEach(t => t.stop()), [streamMic]);

  const alternarMic = async () => {
    if (streamMic) { streamMic.getTracks().forEach(t => t.stop()); setStreamMic(null); ultimoAtaque.current = 0; ataques.current = []; return; }
    try {
      setErroMic(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      void comp.audio.resume();
      setStreamMic(stream);
    } catch { setErroMic("Não foi possível acessar o microfone para detectar o andamento."); }
  };

  const tamanho = compasso === "6/8" ? 6 : Number(compasso[0]);
  return (
    <Painel titulo="Metrônomo">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <button type="button" aria-pressed={ligado} onClick={() => { void comp.audio.resume(); setLigado(v => !v); }}
            className={`rounded px-2.5 py-1 text-xs font-bold ${ligado ? "bg-emerald-600 text-white" : "bg-white/10 text-slate-200"}`}>
            {ligado ? "Parar metrônomo" : "Iniciar metrônomo"}
          </button>
          <label className="ml-auto text-[11px] text-slate-400">BPM
            <input type="number" min={40} max={240} value={bpm} onChange={e => setBpm(Math.max(40, Math.min(240, Number(e.target.value) || 40)))}
              className="ml-1 w-14 rounded bg-black/40 px-1 py-0.5 text-center text-white" />
          </label>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-400">Compasso</span>
          <select value={compasso} onChange={e => setCompasso(e.target.value as Compasso)} className="rounded bg-black/40 px-2 py-1 text-xs text-white">
            <option>4/4</option><option>3/4</option><option>6/8</option>
          </select>
        </div>
        <div className="flex justify-center gap-1.5 py-1" aria-label={`Batida ${batida} de ${tamanho}`}>
          {Array.from({ length: tamanho }, (_, i) => <span key={i} className={`h-2.5 w-2.5 rounded-full ${batida === i + 1 ? "bg-amber-300" : "bg-white/15"}`} />)}
        </div>
        <Deslizador rotulo="Volume do clique" valor={volume} min={0} max={1} passo={0.01} padrao={0.35} onChange={setVolume} />
        <label className="flex items-center gap-2 text-[11px] text-slate-300">
          <input type="checkbox" checked={gravarClique} onChange={e => setGravarClique(e.target.checked)} className="accent-sky-500" />
          Incluir clique na gravação
        </label>
        <TapTempo bpm={bpm} alterar={setBpm} />
        <button type="button" onClick={() => void alternarMic()} className={`w-full rounded py-1.5 text-xs font-semibold ${streamMic ? "bg-emerald-700 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}>
          {streamMic ? "Parar detecção pelo microfone" : "Detectar BPM pelo áudio ao vivo"}
        </button>
        {erroMic && <p className="text-[10px] text-amber-300" role="status">{erroMic}</p>}
      </div>
    </Painel>
  );
}

function TapTempo({ bpm, alterar }: { bpm: number; alterar: (n: number) => void }) {
  const [toques, setToques] = useState<number[]>([]);
  const tocar = () => {
    const agora = performance.now();
    const recentes = [...toques.filter(t => agora - t < 4000), agora];
    setToques(recentes);
    if (recentes.length > 1) {
      const intervalos = recentes.slice(1).map((t, i) => t - recentes[i]).sort((a, b) => a - b);
      const mediana = intervalos[Math.floor(intervalos.length / 2)];
      alterar(Math.max(40, Math.min(240, Math.round(60_000 / mediana))));
    }
  };
  return <button type="button" onClick={tocar} title={`Andamento atual: ${bpm} BPM`}
    className="w-full rounded bg-white/5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10">Tap tempo · toque no pulso</button>;
}
