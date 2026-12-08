import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Headphones, LogIn, Mic, MicOff, Phone, PhoneOff, RefreshCw, Volume2, VolumeX } from "lucide-react";
import { API_BASE } from "@/react-app/config/api";
import { apiFetch } from "@/react-app/services/apiClient";
import { lerSessao } from "@/react-app/utils/sessao";
import { Painel } from "../ui";
import { ChamadaDeVoz, type IngressoVoz } from "./chamada";

const MAX_PARTICIPANTES = 8;
interface SalaAberta { codigo: string; titulo: string; ocupantes: number; capacidade: number; lotada: boolean }
const listarSalas = (signal?: AbortSignal) => apiFetch<SalaAberta[]>("/drumcam/voz/salas", { signal });

const nomeDaSessao = () => lerSessao(typeof sessionStorage === "undefined" ? undefined : sessionStorage)?.usuario?.nome ?? "Músico";
const urlDoSocket = (bilhete: string) => `${API_BASE.replace(/^http/, "ws").replace(/\/+$/, "")}/drumcam/voz/ws?bilhete=${encodeURIComponent(bilhete)}`;
const pedirEntrada = (codigo: string, corpo: { nome: string; retomar?: string }) =>
  apiFetch<IngressoVoz>(`/drumcam/voz/salas/${encodeURIComponent(codigo)}/entrar`, { method: "POST", body: JSON.stringify(corpo) });

/**
 * Drumcam v8 — Sala de Voz (call em áudio entre músicos, em malha WebRTC). O servidor só apresenta os participantes
 * e repassa o sinal; o áudio vai direto entre os aparelhos. Fica montada ao trocar de aba do Drumcam: a call não cai.
 */
export default function SalaDeVoz({ ativa = true, aoMudarEstado }: { ativa?: boolean; aoMudarEstado?: (conectada: boolean) => void }) {
  const nome = useMemo(nomeDaSessao, []);
  const chamada = useMemo(() => new ChamadaDeVoz({ urlDoSocket, reentrar: (codigo, retomar) => pedirEntrada(codigo, { nome, retomar }) }, nome), [nome]);
  const [, redesenhar] = useReducer((n: number) => n + 1, 0);
  const [titulo, setTitulo] = useState("");
  const [tituloAtual, setTituloAtual] = useState("Sala de voz");
  const [salas, setSalas] = useState<SalaAberta[] | null>(null);
  const [erroLista, setErroLista] = useState(false);
  const entrando = useRef(false);
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => chamada.aoMudar(redesenhar), [chamada]);
  useEffect(() => () => chamada.sair(), [chamada]);

  const pedidoSalas = useRef(0);
  const atualizarSalas = useCallback(async (signal?: AbortSignal) => {
    const pedido = ++pedidoSalas.current;
    try {
      const novas = await listarSalas(signal);
      if (!signal?.aborted && pedido === pedidoSalas.current) { setSalas(novas ?? []); setErroLista(false); }
    } catch {
      if (!signal?.aborted && pedido === pedidoSalas.current) { setSalas(null); setErroLista(true); }
    }
  }, []);
  const estadoAtual = chamada.estado;
  useEffect(() => { aoMudarEstado?.(estadoAtual === "conectado"); }, [aoMudarEstado, estadoAtual]);
  useEffect(() => {
    if (!ativa || estadoAtual !== "desconectado") return;
    const ctl = new AbortController();
    let timer: number;
    const atualizar = async () => {
      await atualizarSalas(ctl.signal);
      if (!ctl.signal.aborted) timer = window.setTimeout(() => void atualizar(), 12000);
    };
    void atualizar();
    return () => { pedidoSalas.current++; ctl.abort(); window.clearTimeout(timer); };
  }, [ativa, estadoAtual, atualizarSalas]);

  const entrarCom = async (nomeSala: string, pedir: () => Promise<IngressoVoz>) => {
    if (entrando.current) return;
    entrando.current = true;
    setErro(null);
    setAbrindo(true);
    try {
      setTituloAtual(nomeSala);
      await chamada.entrar(await pedir());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu para entrar na sala.");
    } finally {
      entrando.current = false;
      setAbrindo(false);
    }
  };
  const criarSala = () => {
    const tituloSala = titulo.trim() || "Sala de voz";
    return entrarCom(tituloSala, () => apiFetch<IngressoVoz>("/drumcam/voz/salas", {
      method: "POST", body: JSON.stringify({ nome, tituloSala, listada: true }),
    }));
  };
  const entrarSala = (s: SalaAberta) => entrarCom(s.titulo, () => pedirEntrada(s.codigo, { nome }));

  const { estado, participantes, eu, falando, mutado, ensurdecido, volumes } = chamada;
  const msgErro = erro ?? chamada.erro;

  if (estado === "desconectado") return (
    <Painel titulo="Call · Sala de Voz">
      <div className="mx-auto max-w-xl space-y-3 p-3">
        <p className="text-sm text-slate-300">Entre em uma sala ativa com um toque. As salas aparecem para quem já tem acesso ao Estúdio.</p>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Salas disponíveis</h3>
          <button type="button" onClick={() => void atualizarSalas()} className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-xs font-bold text-white">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Atualizar salas
          </button>
        </div>
        {erroLista ? <p role="alert" className="text-xs text-amber-300">Não deu para carregar as salas. Tente atualizar.</p>
          : salas === null ? <p role="status" className="text-xs text-slate-400">Buscando salas abertas…</p>
            : salas.length === 0 ? <p className="rounded-lg bg-white/5 p-3 text-sm text-slate-400">Nenhuma sala aberta. Crie uma para começar.</p>
              : <ul className="space-y-2" aria-label="Salas de voz disponíveis">
                {salas.map(s => <li key={s.codigo} className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold text-white">{s.titulo}</p>
                    <p className="text-xs text-slate-400">{s.ocupantes}/{s.capacidade} participantes{s.lotada ? " · Sala cheia" : ""}</p>
                  </div>
                  <button type="button" disabled={abrindo || s.lotada} onClick={() => void entrarSala(s)}
                    aria-label={`Ingressar em ${s.titulo}`}
                    className="flex shrink-0 items-center gap-1 rounded bg-white/10 px-3 py-2 text-sm font-bold text-white disabled:opacity-40">
                    <LogIn className="h-4 w-4" aria-hidden />Ingressar
                  </button>
                </li>)}
              </ul>}
        <form onSubmit={e => { e.preventDefault(); void criarSala(); }} className="space-y-2 border-t border-white/10 pt-3">
          <label className="block text-xs font-bold text-slate-300">
            Nome da sala (opcional)
            <input value={titulo} maxLength={60} onChange={e => setTitulo(e.target.value)} placeholder="Ex.: Ensaio de sexta"
              className="mt-1 w-full rounded-md bg-black/30 px-3 py-2 text-sm text-white" />
          </label>
          <button type="submit" disabled={abrindo || erroLista || salas === null}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50">
            <Phone className="h-4 w-4" aria-hidden /> Criar sala
          </button>
        </form>
        <p className="text-xs text-slate-400">Use fone para evitar eco. Se a Mesa estiver aberta, a call pode entrar na gravação em trilhas separadas.</p>
        {msgErro && <p role="alert" className="text-xs text-amber-300">{msgErro}</p>}
      </div>
    </Painel>
  );

  const conectados = participantes.filter(p => p.conectado).length;
  return (
    <Painel titulo={`Sala de Voz · ${tituloAtual}`} acoes={<span className={`text-[10px] ${estado === "conectado" ? "text-emerald-300" : "text-amber-300"}`} aria-live="polite">{estado}</span>}>
      <div className="space-y-2 p-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-auto text-[11px] text-slate-400">{conectados}/{MAX_PARTICIPANTES} participantes</span>
          <button type="button" onClick={() => chamada.mutar(!mutado)} aria-pressed={mutado} aria-label={mutado ? "Ligar microfone" : "Silenciar microfone"} title={mutado ? "Ligar microfone" : "Silenciar microfone"}
            className={`rounded p-2 ${mutado ? "bg-red-600 text-white" : "bg-white/10 text-white"}`}>{mutado ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}</button>
          <button type="button" onClick={() => chamada.ensurdecer(!ensurdecido)} aria-pressed={ensurdecido} aria-label={ensurdecido ? "Voltar a ouvir" : "Ensurdecer"} title={ensurdecido ? "Voltar a ouvir" : "Ensurdecer (não ouve ninguém e fica mudo)"}
            className={`rounded p-2 ${ensurdecido ? "bg-amber-500 text-black" : "bg-white/10 text-white"}`}>{ensurdecido ? <VolumeX className="h-4 w-4" /> : <Headphones className="h-4 w-4" />}</button>
          <button type="button" onClick={() => chamada.sair()} className="flex items-center gap-1 rounded bg-red-600 px-2 py-2 text-xs font-bold text-white"><PhoneOff className="h-4 w-4" />Sair</button>
        </div>
        <ul className="space-y-1" aria-label="Participantes">
          {participantes.map(p => (
            <li key={p.id} className="flex items-center gap-2 rounded bg-black/20 px-2 py-1.5">
              <span title={falando[p.id] ? "Falando" : p.conectado ? "Conectado" : "Caiu (pode voltar)"} aria-label={falando[p.id] ? "Falando" : p.conectado ? "Conectado" : "Desconectado"}
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${falando[p.id] ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : p.conectado ? "bg-slate-500" : "bg-red-500"}`} />
              <span className="min-w-0 flex-1 truncate text-xs font-semibold">{p.nome}{p.id === eu ? " (você)" : ""}{!p.conectado && <span className="ml-1 font-normal text-slate-500">· reconectando</span>}</span>
              {p.id !== eu && <>
                <input type="range" min={0} max={2} step={0.01} value={volumes[p.id] ?? 1} aria-label={`Volume de ${p.nome}`}
                  onChange={e => chamada.volume(p.id, Number(e.target.value))} className="w-24 accent-sky-500 sm:w-28" />
                <span className="w-9 text-right font-mono text-[10px] text-slate-400">{Math.round((volumes[p.id] ?? 1) * 100)}%</span>
                <Volume2 className="h-3.5 w-3.5 text-slate-500" />
              </>}
            </li>
          ))}
        </ul>
        {msgErro && <p role="alert" className="text-xs text-amber-300">{msgErro}</p>}
      </div>
    </Painel>
  );
}
