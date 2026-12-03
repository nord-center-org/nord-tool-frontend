import { useEffect, useRef, useState } from "react";
import { Copy, Headphones, LogIn, Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";
import { API_BASE } from "@/react-app/config/api";
import { apiFetch } from "@/react-app/services/apiClient";
import { lerSessao } from "@/react-app/utils/sessao";
import { Painel } from "../ui";
import { observarFaixaDoEstudio } from "./ponteAudio";

interface BilheteVoz { codigo: string; bilhete: string; }
interface Participante { id: string; nome: string; conectado: boolean }
type Sinal = { tipo: "oferta" | "resposta"; sdp: string } | { tipo: "ice"; candidato: RTCIceCandidateInit };
interface Mensagem { t: string; [key: string]: unknown }
interface Par { pc: RTCPeerConnection; ganho: GainNode | null; analise: AnalyserNode | null; stream: MediaStream | null; mix: MediaStreamAudioDestinationNode; micNode: MediaStreamAudioSourceNode; studioNode: MediaStreamAudioSourceNode | null }
const ICE: RTCConfiguration = { iceServers: [
  { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
] };

/** Sala de voz WebRTC mesh. Cada usuário recebe os streams separadamente para volume local e mix-minus natural. */
export default function SalaDeVoz() {
  const [codigo, setCodigo] = useState("");
  const [sala, setSala] = useState<BilheteVoz | null>(null);
  const [eu, setEu] = useState("");
  const [participantes, setParticipantes] = useState<Participante[]>([]);
  const [estado, setEstado] = useState("desconectado");
  const [mutado, setMutado] = useState(false);
  const [ensurdecido, setEnsurdecido] = useState(false);
  const [falando, setFalando] = useState<Record<string, boolean>>({});
  const [volumes, setVolumes] = useState<Record<string, number>>({});
  const [erro, setErro] = useState<string | null>(null);
  const ws = useRef<WebSocket | null>(null);
  const mic = useRef<MediaStream | null>(null);
  const pares = useRef(new Map<string, Par>());
  const audio = useRef<AudioContext | null>(null);
  const salaRef = useRef<BilheteVoz | null>(null);
  const euRef = useRef("");
  const rosterRef = useRef<Participante[]>([]);
  const studioRef = useRef<MediaStream | null>(null);
  const geracao = useRef(0);

  useEffect(() => { salaRef.current = sala; }, [sala]);
  useEffect(() => { euRef.current = eu; }, [eu]);
  useEffect(() => { rosterRef.current = participantes; }, [participantes]);

  const enviar = (m: Mensagem) => {
    if (ws.current?.readyState === WebSocket.OPEN) ws.current.send(JSON.stringify(m));
  };
  const pararPeer = (id: string) => {
    const p = pares.current.get(id);
    if (!p) return;
    p.pc.close(); p.ganho?.disconnect(); p.analise?.disconnect(); p.mix.disconnect(); p.micNode.disconnect(); p.studioNode?.disconnect();
    p.stream?.getTracks().forEach(t => t.stop());
    pares.current.delete(id);
  };
  const limpar = () => {
    geracao.current++;
    ws.current?.close(); ws.current = null;
    pares.current.forEach(p => { p.pc.close(); p.ganho?.disconnect(); p.analise?.disconnect(); p.mix.disconnect(); p.micNode.disconnect(); p.studioNode?.disconnect(); });
    pares.current.clear();
    mic.current?.getTracks().forEach(t => t.stop()); mic.current = null;
    void audio.current?.close(); audio.current = null;
    setSala(null); setEu(""); setParticipantes([]); setEstado("desconectado"); setFalando({});
  };

  const conectar = async (ingresso: BilheteVoz) => {
    setErro(null);
    setEstado("pedindo microfone");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    mic.current = stream;
    const ctx = new AudioContext();
    audio.current = ctx;
    await ctx.resume();
    setSala(ingresso);
    const wsUrl = `${API_BASE.replace(/^http/, "ws").replace(/\/+$/, "")}/drumcam/voz/ws?bilhete=${encodeURIComponent(ingresso.bilhete)}`;
    const socket = new WebSocket(wsUrl);
    ws.current = socket;
    const rodada = ++geracao.current;
    socket.onopen = () => { if (rodada === geracao.current) setEstado("conectado"); };
    socket.onerror = () => { if (rodada === geracao.current) setErro("Falha na conexão com a sala. Confira se o backend de voz está atualizado."); };
    socket.onclose = () => { if (rodada === geracao.current) setEstado("reconectando"); };

    const criarPar = async (id: string, iniciar: boolean) => {
      if (pares.current.has(id) || !mic.current || !audio.current) return;
      const pc = new RTCPeerConnection(ICE);
      const mix = ctx.createMediaStreamDestination();
      const micNode = ctx.createMediaStreamSource(mic.current);
      micNode.connect(mix);
      const studioNode = studioRef.current ? ctx.createMediaStreamSource(studioRef.current) : null;
      studioNode?.connect(mix);
      const par: Par = { pc, ganho: null, analise: null, stream: null, mix, micNode, studioNode };
      pares.current.set(id, par);
      pc.addTrack(mix.stream.getAudioTracks()[0], mix.stream);
      pc.onicecandidate = e => { if (e.candidate) enviar({ t: "sinal", para: id, dados: { tipo: "ice", candidato: e.candidate.toJSON() } }); };
      pc.ontrack = e => {
        const remote = e.streams[0] ?? new MediaStream([e.track]);
        par.stream = remote;
        const src = audio.current!.createMediaStreamSource(remote);
        const gain = audio.current!.createGain();
        const analyser = audio.current!.createAnalyser(); analyser.fftSize = 512;
        const value = volumes[id] ?? 1;
        gain.gain.value = ensurdecido ? 0 : value;
        src.connect(gain).connect(audio.current!.destination);
        src.connect(analyser);
        par.ganho = gain; par.analise = analyser;
      };
      pc.onconnectionstatechange = () => {
        if (["failed", "closed"].includes(pc.connectionState)) pararPeer(id);
      };
      if (iniciar) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        enviar({ t: "sinal", para: id, dados: { tipo: "oferta", sdp: offer.sdp ?? "" } });
      }
    };

    socket.onmessage = ev => {
      let m: Mensagem;
      try { m = JSON.parse(String(ev.data)) as Mensagem; } catch { return; }
      if (m.t === "roster" && Array.isArray(m.participantes) && typeof m.eu === "string") {
        const lista = m.participantes as Participante[];
        const meuId = m.eu;
        setEu(meuId); setParticipantes(lista);
        const ativos = new Set(lista.filter(p => p.conectado && p.id !== meuId).map(p => p.id));
        for (const id of [...pares.current.keys()]) if (!ativos.has(id)) pararPeer(id);
        for (const p of lista) {
          if (!p.conectado || p.id === meuId || pares.current.has(p.id)) continue;
          void criarPar(p.id, meuId.localeCompare(p.id) < 0);
        }
      } else if (m.t === "sinal" && typeof m.de === "string" && m.dados && typeof m.dados === "object") {
        const id = m.de, dados = m.dados as Sinal;
        const existente = pares.current.get(id);
        void (async () => {
          if (!existente) await criarPar(id, false);
          const par = pares.current.get(id);
          if (!par) return;
          if (dados.tipo === "oferta") {
            await par.pc.setRemoteDescription({ type: "offer", sdp: dados.sdp });
            const answer = await par.pc.createAnswer();
            await par.pc.setLocalDescription(answer);
            enviar({ t: "sinal", para: id, dados: { tipo: "resposta", sdp: answer.sdp ?? "" } });
          } else if (dados.tipo === "resposta") await par.pc.setRemoteDescription({ type: "answer", sdp: dados.sdp });
          else if (dados.tipo === "ice") await par.pc.addIceCandidate(dados.candidato).catch(() => undefined);
        })().catch(() => undefined);
      } else if (m.t === "erro") setErro(typeof m.mensagem === "string" ? m.mensagem : "A sala recusou a operação.");
    };

    const monitor = window.setInterval(() => {
      const novos: Record<string, boolean> = {};
      for (const [id, par] of pares.current) {
        if (!par.analise) continue;
        const b = new Float32Array(par.analise.fftSize);
        par.analise.getFloatTimeDomainData(b);
        let rms = 0;
        for (const x of b) rms += x * x;
        novos[id] = Math.sqrt(rms / b.length) > 0.035;
      }
      setFalando(novos);
    }, 100);
    socket.addEventListener("close", () => window.clearInterval(monitor), { once: true });
  };

  const criarSala = async () => {
    try {
      const r = await apiFetch<BilheteVoz>("/drumcam/voz/salas", { method: "POST", body: JSON.stringify({ nome: lerSessao(typeof sessionStorage === "undefined" ? undefined : sessionStorage)?.usuario?.nome ?? "Músico" }) });
      await conectar(r);
    } catch (e) { setErro((e as Error).message); }
  };
  const entrarSala = async () => {
    try {
      const r = await apiFetch<BilheteVoz>(`/drumcam/voz/salas/${encodeURIComponent(codigo.trim().toUpperCase())}/entrar`, { method: "POST", body: JSON.stringify({ nome: lerSessao(typeof sessionStorage === "undefined" ? undefined : sessionStorage)?.usuario?.nome ?? "Músico" }) });
      await conectar(r);
    } catch (e) { setErro((e as Error).message); }
  };

  useEffect(() => () => limpar(), []);
  useEffect(() => observarFaixaDoEstudio(stream => {
    studioRef.current = stream;
    for (const par of pares.current.values()) {
      par.studioNode?.disconnect();
      par.studioNode = stream && audio.current ? audio.current.createMediaStreamSource(stream) : null;
      par.studioNode?.connect(par.mix);
    }
  }), []);
  useEffect(() => {
    for (const [id, par] of pares.current) if (par.ganho) par.ganho.gain.setTargetAtTime(ensurdecido ? 0 : volumes[id] ?? 1, audio.current?.currentTime ?? 0, 0.02);
  }, [volumes, ensurdecido]);
  const mutar = (value: boolean) => { mic.current?.getAudioTracks().forEach(t => { t.enabled = !value; }); setMutado(value); };
  const copiar = () => { if (sala) void navigator.clipboard?.writeText(sala.codigo); };

  if (!sala) return (
    <Painel titulo="Call · Sala de Voz">
      <div className="mx-auto max-w-xl space-y-3 p-3">
        <p className="text-sm text-slate-300">Crie uma sala ou entre com um código para conversar em áudio. Use fones para evitar eco.</p>
        <button type="button" onClick={() => void criarSala()} className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-bold text-white hover:bg-sky-500"><Phone className="h-4 w-4" />Criar sala</button>
        <form onSubmit={e => { e.preventDefault(); void entrarSala(); }} className="flex gap-2">
          <input value={codigo} maxLength={8} onChange={e => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))} placeholder="Código da sala" aria-label="Código da sala" className="min-w-0 flex-1 rounded-md bg-black/30 px-3 py-2 font-mono text-sm text-white" />
          <button disabled={!codigo.trim()} className="flex items-center gap-1 rounded bg-white/10 px-3 py-2 text-sm font-bold disabled:opacity-40"><LogIn className="h-4 w-4" />Entrar</button>
        </form>
        {erro && <p role="alert" className="text-xs text-amber-300">{erro}</p>}
      </div>
    </Painel>
  );

  return (
    <Painel titulo={`Sala de Voz · ${sala.codigo}`} acoes={<span className="text-[10px] text-slate-400">{estado}</span>}>
      <div className="space-y-2 p-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={copiar} className="flex items-center gap-1 rounded bg-white/10 px-2 py-1 text-xs font-bold"><Copy className="h-3.5 w-3.5" />Código {sala.codigo}</button>
          <span className="mr-auto text-[11px] text-slate-400">{participantes.filter(p => p.conectado).length}/8 participantes</span>
          <button type="button" onClick={() => mutar(!mutado)} aria-pressed={mutado} className={`rounded p-2 ${mutado ? "bg-red-600 text-white" : "bg-white/10 text-white"}`} title={mutado ? "Ligar microfone" : "Silenciar microfone"}>{mutado ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}</button>
          <button type="button" onClick={() => setEnsurdecido(v => !v)} aria-pressed={ensurdecido} className={`rounded p-2 ${ensurdecido ? "bg-amber-500 text-black" : "bg-white/10 text-white"}`} title={ensurdecido ? "Ligar áudio" : "Ensurdecer"}>{ensurdecido ? <VolumeX className="h-4 w-4" /> : <Headphones className="h-4 w-4" />}</button>
          <button type="button" onClick={limpar} className="flex items-center gap-1 rounded bg-red-600 px-2 py-2 text-xs font-bold text-white"><PhoneOff className="h-4 w-4" />Sair</button>
        </div>
        <ul className="space-y-1">
          {participantes.map(p => (
            <li key={p.id} className="flex items-center gap-2 rounded bg-black/20 px-2 py-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${falando[p.id] ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : p.conectado ? "bg-slate-500" : "bg-red-500"}`} />
              <span className="min-w-0 flex-1 truncate text-xs font-semibold">{p.nome}{p.id === eu ? " (você)" : ""}</span>
              {p.id !== eu && <input type="range" min={0} max={2} step={0.01} value={volumes[p.id] ?? 1} aria-label={`Volume de ${p.nome}`}
                onChange={e => setVolumes(v => ({ ...v, [p.id]: Number(e.target.value) }))} className="w-28 accent-sky-500" />}
              {p.id !== eu && <Volume2 className="h-3.5 w-3.5 text-slate-500" />}
            </li>
          ))}
        </ul>
        {erro && <p role="alert" className="text-xs text-amber-300">{erro}</p>}
      </div>
    </Painel>
  );
}
