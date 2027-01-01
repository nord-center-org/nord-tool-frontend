import { useEffect, useRef, useState } from "react";
import { Shuffle, Trophy, X } from "lucide-react";
import HistoricoCopasAcesso from "./HistoricoCopas";
import { RODADAS_COPA, type RodadasCopa } from "@/react-app/utils/games/copa";
import type { Jogo } from "@/react-app/utils/games/catalogo";
import type { Dificuldade } from "@/react-app/utils/games/bombas";
import { usePadsDaCopa } from "./padsDaCopa";
import { gamepadDoP1 } from "@/react-app/components/games/entrada/entrada";

export type OpcoesCopaMista = { rodadas: RodadasCopa; jogos: string[]; bots: number; dificuldade: Dificuldade; automatico: boolean };
const campo = "min-h-11 w-full rounded-lg border border-white/20 bg-slate-950 px-3 text-white";

export type PadConectado = { indice: number; nome: string };

export function ConfigCopa({ jogos, pads, padsJogando, tokensJogando, alternarPad, iniciar }: { jogos: readonly Jogo[]; pads: readonly PadConectado[]; padsJogando: number[]; tokensJogando?: readonly string[]; alternarPad: (indice: number, entrar: boolean) => void; iniciar: (opcoes: OpcoesCopaMista) => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [aberto, setAberto] = useState(false);
  const controles = Math.min(7, padsJogando.length);
  // O 1º controle que não entrou sozinho joga com você (teclado e toque também).
  const seuPad = gamepadDoP1(padsJogando);
  usePadsDaCopa({ aberto, raiz: () => modal.current, jogando: padsJogando, tokensJogando, entrar: i => alternarPad(i, true), sair: i => alternarPad(i, false), iniciar: () => form.current?.requestSubmit(), fechar: () => modal.current?.close() });
  const [rodadas, setRodadas] = useState<RodadasCopa>(5);
  const [bots, setBots] = useState(0);
  const [dificuldade, setDificuldade] = useState<Dificuldade>("medio");
  const [automatico, setAutomatico] = useState(true);
  const [manual, setManual] = useState(false);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const botsAtivos = Math.max(controles === 0 ? 1 : 0, Math.min(7 - controles, bots));
  const total = 1 + controles + botsAtivos;
  const disponiveis = jogos.filter(j => total >= j.minJogadores && total <= j.maxJogadores);
  const ativos = disponiveis.filter(j => !manual || selecionados.includes(j.id));
  return <section aria-labelledby="titulo-copa-games" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300/25 bg-gradient-to-r from-amber-950/80 to-slate-950 p-4 sm:p-6">
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-200"><Trophy size={16} aria-hidden /> Torneio local</p>
      <h2 id="titulo-copa-games" className="mt-1 text-2xl font-black text-white">Modo Copa</h2>
      <p className="mt-1 text-sm text-amber-50/80">Jogos sorteados, partidas rápidas e um ranking até o pódio.</p>
    </div>
    <div className="flex flex-wrap gap-2"><button type="button" onClick={() => { modal.current?.showModal(); setAberto(true); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-300 px-4 font-black text-slate-950 hover:bg-amber-200"><Shuffle size={17} aria-hidden /> Configurar Copa</button><HistoricoCopasAcesso/></div>
    <dialog ref={modal} data-gamepad-proprio={aberto ? "" : undefined} onClose={() => setAberto(false)} aria-labelledby="config-copa-titulo" className="max-h-[90dvh] w-[min(34rem,calc(100%-1.5rem))] overflow-auto rounded-2xl border border-amber-300/25 bg-slate-900 p-4 text-white backdrop:bg-black/75 sm:p-6">
      <form ref={form} className="space-y-4" onSubmit={e => { e.preventDefault(); if (!ativos.length) return; modal.current?.close(); iniciar({ rodadas, jogos: ativos.map(j => j.id), bots: botsAtivos, dificuldade, automatico }); }}>
        <header className="flex justify-between gap-3"><div><h3 id="config-copa-titulo" className="text-xl font-black">Configurar Copa</h3><p className="text-sm text-slate-300">Uma vitória decide cada partida. A colocação vale pontos.</p></div><button type="button" aria-label="Fechar configuração da Copa" onClick={() => modal.current?.close()} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/10"><X size={18} aria-hidden /></button></header>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm">Rodadas<select className={campo} value={rodadas} onChange={e => { const n = RODADAS_COPA.find(x => x === Number(e.target.value)); if (n) setRodadas(n); }}>{RODADAS_COPA.map(n => <option key={n}>{n}</option>)}</select></label>
          <label className="grid gap-1 text-sm">Bots<select className={campo} value={botsAtivos} onChange={e => setBots(Number(e.target.value))}>{Array.from({ length: 8 - controles }, (_, n) => n).filter(n => controles > 0 || n > 0).map(n => <option key={n}>{n}</option>)}</select></label>
          <label className="grid gap-1 text-sm">Dificuldade<select className={campo} value={dificuldade} onChange={e => { const d = e.target.value; if (d === "facil" || d === "medio" || d === "dificil") setDificuldade(d); }}><option value="facil">Fácil</option><option value="medio">Médio</option><option value="dificil">Difícil</option></select></label>
        </div>
        <fieldset className="space-y-2 rounded-xl bg-white/5 p-3"><legend className="px-1 text-xs font-bold text-amber-100">Controles</legend>
          {pads.length === 0 ? <p className="text-sm text-slate-300">Nenhum gamepad detectado. Aperte qualquer botão no controle para ele aparecer.</p>
            : <ul className="grid gap-1 text-sm" aria-live="polite">{pads.map(p => <li key={p.indice} className="flex items-center justify-between gap-2">
              <span>Controle {p.indice + 1}</span>
              {p.indice === seuPad ? <span className="font-bold text-amber-200">Você</span>
                : padsJogando.includes(p.indice) ? <button type="button" onClick={() => alternarPad(p.indice, false)} className="font-bold text-emerald-300">Jogando · B sai</button>
                : <button type="button" onClick={() => alternarPad(p.indice, true)} className="text-slate-300">Aperte A para entrar</button>}
            </li>)}</ul>}
          <p className="text-xs text-slate-400">No seu controle: direcional navega, ← → muda o valor, A confirma, B fecha e Start sorteia.</p>
        </fieldset>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={manual} onChange={e => { setManual(e.target.checked); if (e.target.checked && !selecionados.length) setSelecionados(disponiveis.map(j => j.id)); }} /> Escolher os jogos do sorteio</label>
        {manual && <fieldset className="space-y-2 rounded-xl bg-white/5 p-3"><legend className="px-1 text-xs font-bold text-amber-100">Jogos elegíveis</legend><div className="flex gap-4 text-xs font-bold text-amber-200"><button type="button" onClick={() => setSelecionados(disponiveis.map(j => j.id))}>Marcar todos</button><button type="button" onClick={() => setSelecionados([])}>Limpar seleção</button></div><div className="grid max-h-44 gap-2 overflow-y-auto sm:grid-cols-2">{disponiveis.map(j => <label key={j.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selecionados.includes(j.id)} onChange={() => setSelecionados(p => p.includes(j.id) ? p.filter(id => id !== j.id) : [...p, j.id])} />{j.nome}</label>)}</div></fieldset>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={automatico} onChange={e => setAutomatico(e.target.checked)} /> Avançar automaticamente após o placar</label>
        <p className="text-xs text-slate-300" aria-live="polite">{total} participantes · {ativos.length} {ativos.length === 1 ? "jogo no sorteio" : "jogos no sorteio"}. {ativos.length < rodadas ? "Os jogos podem repetir após todos saírem." : "Sem repetir jogos nesta Copa."} Só jogos nativos com partida competitiva.</p>
        <button disabled={!ativos.length} className="min-h-11 rounded-lg bg-amber-300 px-4 font-black text-slate-950 disabled:opacity-50">Sortear e jogar</button>
      </form>
    </dialog>
  </section>;
}

export function ProximaCopa({ nome, avancar }: { nome: string; avancar: () => void }) {
  const [restam, setRestam] = useState(8);
  const [pausado, pausar] = useState(false);
  const callback = useRef(avancar);
  useEffect(() => { callback.current = avancar; }, [avancar]);
  useEffect(() => {
    if (pausado) return;
    const timer = window.setInterval(() => { if (!document.hidden) setRestam(n => Math.max(0, n - 1)); }, 1000);
    return () => window.clearInterval(timer);
  }, [pausado]);
  useEffect(() => { if (!pausado && restam === 0) callback.current(); }, [pausado, restam]);
  return <p className="mt-2 text-xs text-slate-700">A seguir: <strong>{nome}</strong> · {pausado ? "Pausado" : restam + " s"} <button type="button" onClick={() => pausar(!pausado)} className="ml-2 font-bold underline">{pausado ? "Retomar" : "Pausar"}</button></p>;
}
