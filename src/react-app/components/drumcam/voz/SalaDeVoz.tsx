import { useEffect, useMemo, useReducer, useState } from "react";
import { Copy, Headphones, LogIn, Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react";
import { API_BASE } from "@/react-app/config/api";
import { apiFetch } from "@/react-app/services/apiClient";
import { lerSessao } from "@/react-app/utils/sessao";
import { codigoDaSala } from "@/react-app/utils/salaDeVoz";
import { Painel } from "../ui";
import { ChamadaDeVoz, type IngressoVoz } from "./chamada";

const MAX_PARTICIPANTES = 8;

const nomeDaSessao = () => lerSessao(typeof sessionStorage === "undefined" ? undefined : sessionStorage)?.usuario?.nome ?? "Músico";
const urlDoSocket = (bilhete: string) => `${API_BASE.replace(/^http/, "ws").replace(/\/+$/, "")}/drumcam/voz/ws?bilhete=${encodeURIComponent(bilhete)}`;
const pedirEntrada = (codigo: string, corpo: { nome: string; retomar?: string }) =>
  apiFetch<IngressoVoz>(`/drumcam/voz/salas/${encodeURIComponent(codigo)}/entrar`, { method: "POST", body: JSON.stringify(corpo) });

/**
 * Drumcam v8 — Sala de Voz (call em áudio entre músicos, em malha WebRTC). O servidor só apresenta os participantes
 * e repassa o sinal; o áudio vai direto entre os aparelhos. Fica montada ao trocar de aba do Drumcam: a call não cai.
 */
export default function SalaDeVoz() {
  const nome = useMemo(nomeDaSessao, []);
  const chamada = useMemo(() => new ChamadaDeVoz({ urlDoSocket, reentrar: (codigo, retomar) => pedirEntrada(codigo, { nome, retomar }) }, nome), [nome]);
  const [, redesenhar] = useReducer((n: number) => n + 1, 0);
  const [codigo, setCodigo] = useState("");
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => chamada.aoMudar(redesenhar), [chamada]);
  useEffect(() => () => chamada.sair(), [chamada]);

  const entrarCom = async (pedir: () => Promise<IngressoVoz>) => {
    setErro(null);
    setAbrindo(true);
    try {
      await chamada.entrar(await pedir());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu para entrar na sala.");
    } finally {
      setAbrindo(false);
    }
  };
  const criarSala = () => entrarCom(() => apiFetch<IngressoVoz>("/drumcam/voz/salas", { method: "POST", body: JSON.stringify({ nome }) }));
  const entrarSala = () => entrarCom(() => pedirEntrada(codigoDaSala(codigo), { nome }));

  const { estado, participantes, eu, falando, mutado, ensurdecido, volumes } = chamada;
  const msgErro = erro ?? chamada.erro;

  if (estado === "desconectado") return (
    <Painel titulo="Call · Sala de Voz">
      <div className="mx-auto max-w-xl space-y-3 p-3">
        <p className="text-sm text-slate-300">Crie uma sala ou entre com um código para conversar em áudio com até {MAX_PARTICIPANTES} músicos. Use fone para não dar eco.</p>
        <p className="text-xs text-slate-400">Com a Mesa aberta, a call recebe a mistura do Estúdio e a gravação leva a voz de cada participante numa trilha separada.</p>
        <button type="button" disabled={abrindo} onClick={() => void criarSala()} className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50"><Phone className="h-4 w-4" />Criar sala</button>
        <form onSubmit={e => { e.preventDefault(); void entrarSala(); }} className="flex gap-2">
          <input value={codigo} maxLength={8} onChange={e => setCodigo(codigoDaSala(e.target.value))} placeholder="Código da sala" aria-label="Código da sala" className="min-w-0 flex-1 rounded-md bg-black/30 px-3 py-2 font-mono text-sm text-white" />
          <button disabled={!codigo.trim() || abrindo} className="flex items-center gap-1 rounded bg-white/10 px-3 py-2 text-sm font-bold disabled:opacity-40"><LogIn className="h-4 w-4" />Entrar</button>
        </form>
        {msgErro && <p role="alert" className="text-xs text-amber-300">{msgErro}</p>}
      </div>
    </Painel>
  );

  const conectados = participantes.filter(p => p.conectado).length;
  return (
    <Painel titulo={`Sala de Voz · ${chamada.codigo}`} acoes={<span className={`text-[10px] ${estado === "conectado" ? "text-emerald-300" : "text-amber-300"}`} aria-live="polite">{estado}</span>}>
      <div className="space-y-2 p-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => void navigator.clipboard?.writeText(chamada.codigo)} className="flex items-center gap-1 rounded bg-white/10 px-2 py-1 text-xs font-bold" title="Copiar o código para mandar a quem vai entrar"><Copy className="h-3.5 w-3.5" />Código {chamada.codigo}</button>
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
