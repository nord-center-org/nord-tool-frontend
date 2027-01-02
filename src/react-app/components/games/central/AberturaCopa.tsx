import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, Gamepad2, Trophy, User } from "lucide-react";
import { som } from "@/react-app/components/games/audio/sintetizador";
import { arteComVersao, CAPAS_JOGOS } from "@/react-app/utils/games/capasJogos";
import { JOGOS } from "@/react-app/utils/games/catalogo";
import { CapaProcedural } from "./CapaJogo";
import { usePadsDaCopa } from "./padsDaCopa";
import { carregarConfigCache, lerGamepad, gamepadDoP1 } from "@/react-app/components/games/entrada/entrada";
import type { PadConectado } from "./ConfigCopa";

type JogoCopa = { id: string; nome: string };
export type VagaAbertura = { nome: string; tipo: "voce" | "pad" | "bot" };

const ESTILO = `
@keyframes copa-entra { from { opacity: 0; transform: translateY(18px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes copa-carimbo { 0% { transform: scale(1.25); filter: brightness(2) } 100% { transform: scale(1); filter: none } }
@keyframes copa-numero { 0% { opacity: 0; transform: scale(2.4) } 25% { opacity: 1; transform: scale(1) } 85% { opacity: 1 } 100% { opacity: 0; transform: scale(.7) } }
@keyframes copa-faixa { from { transform: translateX(-110%) } to { transform: none } }
.copa-entra { animation: copa-entra .45s cubic-bezier(.2,.8,.2,1) both }
.copa-carimbo { animation: copa-carimbo .35s ease-out both }
.copa-numero { animation: copa-numero 1s ease-out both }
.copa-faixa { animation: copa-faixa .5s cubic-bezier(.2,.8,.2,1) both }
@media (max-height: 560px) and (orientation: landscape) {
  .copa-vinheta-conteudo { display: grid; grid-template-columns: minmax(90px, 25vw) minmax(0, 1fr); grid-template-rows: auto auto auto auto; column-gap: 24px; row-gap: 8px; max-width: 94vw; width: 650px; }
  .copa-vinheta-capa { grid-column: 1; grid-row: 1 / 5; width: min(25vw, 29vh); justify-self: center; }
  .copa-vinheta-faixa, .copa-vinheta-nome, .copa-vinheta-contagem, .copa-vinheta-pular { grid-column: 2; justify-self: center; }
  .copa-vinheta-nome { font-size: clamp(1.6rem, 6vh, 2.8rem); }
  .copa-vinheta-contagem { font-size: clamp(2rem, 14vh, 4rem); height: 18vh; }
  .copa-roleta-cartas { grid-template-columns: repeat(7,minmax(0,1fr)); gap: 6px; }
}
@media (prefers-reduced-motion: reduce) { .copa-entra, .copa-carimbo, .copa-numero, .copa-faixa { animation: none } }
`;

const fundo = "fixed inset-0 z-[110] overflow-hidden bg-[radial-gradient(circle_at_50%_0%,#78350f_0%,#0f172a_55%,#020617_100%)] text-white";

function Capa({ id, nome, className = "" }: { id: string; nome: string; className?: string }) {
  const url = arteComVersao(CAPAS_JOGOS[id]);
  const [falhou, setFalhou] = useState<string | null>(null);
  const jogo = JOGOS.find(j => j.id === id);
  return <div className={"relative overflow-hidden rounded-xl border border-amber-200/30 bg-slate-800 " + className}>
    {url && falhou !== url ? <img src={url} onError={() => setFalhou(url)} alt="" className="absolute inset-0 h-full w-full object-cover" /> : jogo && <CapaProcedural jogo={jogo} className="absolute inset-0 h-full w-full" />}
    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-2 pb-1.5 pt-6 text-left text-xs font-black uppercase leading-tight sm:text-sm">{nome}</span>
  </div>;
}

/**
 * Abertura da Copa em tela cheia: lobby (quem joga; gamepads entram com A, Start começa) e a roleta que sorteia
 * a ordem dos jogos. Na revanche, pula o lobby e vai direto à roleta.
 */
export function AberturaCopa({ jogos, rodadas, vagas, pads, padsJogando, padPrincipal, alternarPad, pularLobby, sortear, onComecar, onCancelar }: {
  jogos: readonly JogoCopa[]; rodadas: number; vagas: readonly VagaAbertura[]; pads: readonly PadConectado[]; padsJogando: number[]; padPrincipal?:number|null;
  alternarPad: (indice: number, entrar: boolean) => void; pularLobby: boolean; sortear: () => string[];
  onComecar: (ordem: string[]) => void; onCancelar: () => void;
}) {
  const [sorteio, setSorteio] = useState<{ ordem: string[]; jogos: readonly JogoCopa[] } | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const ordenou = useRef(false);
  useEffect(() => {
    if (pularLobby && !ordenou.current) {
      ordenou.current = true;
      const repeticao = sortear();
      if (repeticao.length) setSorteio({ ordem: repeticao, jogos: [...jogos] });
    }
  }, [pularLobby, sortear, jogos]);
  const girar = () => { if (!jogos.length) return; const proxima = sortear(); if (!proxima.length) return; som.destravar(); som.clique(); setSorteio({ ordem: proxima, jogos: [...jogos] }); };
  usePadsDaCopa({ aberto: !sorteio, raiz: () => raiz.current, jogando: padsJogando, principal:padPrincipal, entrar: i => { som.moeda(); alternarPad(i, true); }, sair: i => alternarPad(i, false), iniciar: girar, fechar: onCancelar });
  return createPortal(<div ref={raiz} data-gamepad-proprio="" className={fundo} role="dialog" aria-modal="true" aria-labelledby="abertura-copa-titulo">
    <style>{ESTILO}</style>
    {sorteio ? <Roleta jogos={sorteio.jogos} ordem={sorteio.ordem} onFim={() => onComecar(sorteio.ordem)} />
      : <Lobby podeSortear={jogos.length > 0} rodadas={rodadas} vagas={vagas} pads={pads} padsJogando={padsJogando} padPrincipal={padPrincipal} alternarPad={alternarPad} girar={girar} onCancelar={onCancelar} />}
  </div>, document.body);
}

function Lobby({ podeSortear, rodadas, vagas, pads, padsJogando, padPrincipal, alternarPad, girar, onCancelar }: {
  podeSortear: boolean; rodadas: number; vagas: readonly VagaAbertura[]; pads: readonly PadConectado[]; padsJogando: number[]; padPrincipal?:number|null;
  alternarPad: (indice: number, entrar: boolean) => void; girar: () => void; onCancelar: () => void;
}) {
  // O 1º controle que não entrou é o seu; os outros que ainda não entraram aparecem como vaga livre.
  const seuPad = padPrincipal===undefined?gamepadDoP1(padsJogando):padPrincipal;
  const fora = pads.filter(p => !padsJogando.includes(p.indice) && p.indice !== seuPad);
  const icone = (t: VagaAbertura["tipo"]) => t === "voce" ? <User size={18} aria-hidden /> : t === "pad" ? <Gamepad2 size={18} aria-hidden /> : <Bot size={18} aria-hidden />;
  return <div className="mx-auto flex h-full max-w-4xl flex-col justify-center gap-4 overflow-y-auto p-4 sm:p-6" style={{ justifyContent: "safe center" }}>
    <header className="copa-entra text-center">
      <p className="flex items-center justify-center gap-2 text-sm font-black uppercase tracking-[0.3em] text-amber-300"><Trophy size={18} aria-hidden /> Modo Copa · {rodadas} rodadas</p>
      <h2 id="abertura-copa-titulo" className="mt-2 text-4xl font-black sm:text-6xl">Quem vai jogar?</h2>
    </header>
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-live="polite">
      {vagas.map((v, i) => <li key={v.nome + i} className="copa-entra flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-3 font-bold" style={{ animationDelay: i * 70 + "ms" }}>
        <span className={v.tipo === "bot" ? "text-slate-300" : "text-amber-300"}>{icone(v.tipo)}</span><span className="truncate">{v.nome}</span>
      </li>)}
      {fora.map(p => <li key={"fora" + p.indice}><button type="button" onClick={() => alternarPad(p.indice, true)} className="flex h-full w-full motion-safe:animate-pulse items-center gap-2 rounded-2xl border border-dashed border-amber-300/50 p-3 text-left text-sm text-amber-100">
        <Gamepad2 size={18} aria-hidden /> Controle {p.indice + 1}: aperte A
      </button></li>)}
    </ul>
    <p className="text-center text-sm text-slate-300">{pads.length > 1 ? "Outros controles: A entra, B sai." : "Ligue outro controle para entrar automaticamente."} No seu: Start ou A em “Sortear” começa, B volta.</p>
    {!podeSortear && <p role="alert" className="text-center text-sm text-amber-200">Nenhum dos jogos selecionados comporta {vagas.length} participantes. Ajuste os controles ou volte para escolher outros jogos.</p>}
    <div className="flex justify-center gap-3">
      <button type="button" onClick={onCancelar} className="min-h-12 rounded-xl bg-white/10 px-5 font-bold">Voltar</button>
      <button type="button" autoFocus disabled={!podeSortear} onClick={girar} className="min-h-12 rounded-xl bg-amber-300 px-6 text-lg font-black text-slate-950 focus-visible:ring-4 focus-visible:ring-amber-100 disabled:opacity-50">Sortear os jogos</button>
    </div>
  </div>;
}

function Roleta({ jogos, ordem, onFim }: { jogos: readonly JogoCopa[]; ordem: string[]; onFim: () => void }) {
  const [parados, setParados] = useState(0);
  const [giro, setGiro] = useState(0);
  const fim = useRef(onFim);
  useEffect(() => { fim.current = onFim; });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setGiro(g => g + 1), 90);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    if (parados >= ordem.length) { som.vitoria(); const t = window.setTimeout(() => fim.current(), 1800); return () => window.clearTimeout(t); }
    const t = window.setTimeout(() => { som.colocar(); setParados(p => p + 1); }, parados === 0 ? 1200 : 750);
    return () => window.clearTimeout(t);
  }, [parados, ordem.length]);
  const nome = (id: string) => jogos.find(j => j.id === id)?.nome ?? id;
  return <div className="mx-auto flex h-full max-w-5xl flex-col justify-center gap-4 overflow-y-auto p-4 sm:p-6" style={{ justifyContent: "safe center" }}>
    <h2 id="abertura-copa-titulo" className="copa-entra text-center text-3xl font-black sm:text-5xl">Sorteando os jogos…</h2>
    <ol className="copa-roleta-cartas grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7" aria-live="polite">
      {ordem.map((id, i) => {
        const parado = i < parados;
        const mostrado = parado ? id : jogos[(giro + i * 3) % jogos.length]?.id ?? id;
        return <li key={i} className="copa-entra" style={{ animationDelay: i * 80 + "ms" }}>
          <p className="mb-1 text-center text-xs font-black uppercase tracking-widest text-amber-200">Rodada {i + 1}</p>
          <Capa key={parado ? "p" : "g"} id={mostrado} nome={nome(mostrado)} className={"aspect-[3/4] " + (parado ? "copa-carimbo ring-2 ring-amber-300" : "opacity-60 blur-[1px]")} />
        </li>;
      })}
    </ol>
    <p className="text-center text-sm text-slate-300" aria-hidden={parados < ordem.length}>{parados >= ordem.length ? "Prontos? A Copa vai começar!" : " "}</p>
  </div>;
}

/** Vinheta antes de cada rodada: “Rodada 2 de 5 · nome”, contagem 3-2-1 e “Já!”. A, Start ou clique pulam. */
export function VinhetaCopa({ numero, rodadas, id, nome, onFim }: { numero: number; rodadas: number; id: string; nome: string; onFim: () => void }) {
  const [passo, setPasso] = useState(0);
  const fim = useRef(onFim);
  const feito = useRef(false);
  useEffect(() => { fim.current = onFim; });
  const terminar = () => { if (!feito.current) { feito.current = true; fim.current(); } };
  useEffect(() => {
    if (passo >= 5) { terminar(); return; }
    if (passo >= 1) som.contagem(passo === 4);
    const t = window.setTimeout(() => setPasso(p => p + 1), passo === 0 ? 1300 : passo === 4 ? 600 : 850);
    return () => window.clearTimeout(t);
  }, [passo]);
  useEffect(() => {
    let quadro = 0;
    const antes = new Map<number, boolean>();
    const ler = () => {
      quadro = requestAnimationFrame(ler);
      let pads: readonly (Gamepad | null)[];
      try { pads = navigator.getGamepads?.() ?? []; } catch { return; }
      for (const p of pads) {
        if (!p?.connected) continue;
        const l = lerGamepad(p.index, carregarConfigCache());
        const agora = !!(l?.a || l?.pausa);
        if (agora && antes.get(p.index) === false) terminar();
        antes.set(p.index, agora);
      }
    };
    quadro = requestAnimationFrame(ler);
    return () => cancelAnimationFrame(quadro);
  }, []);
  const contagem = ["", "3", "2", "1", "Já!"][passo] ?? "";
  return createPortal(<div data-gamepad-proprio="" className={fundo + " grid place-items-center"} role="status" aria-live="assertive">
    <style>{ESTILO}</style>
    <div className="copa-vinheta-conteudo flex flex-col items-center gap-5 px-4 text-center">
      <p className="copa-vinheta-faixa copa-faixa rounded-full bg-amber-300 px-5 py-1.5 text-sm font-black uppercase tracking-[0.3em] text-slate-950">Rodada {numero} de {rodadas}</p>
      <Capa id={id} nome="" className="copa-vinheta-capa copa-entra aspect-[3/4] w-40 sm:w-56" />
      <h2 className="copa-vinheta-nome copa-entra text-4xl font-black sm:text-6xl" style={{ animationDelay: "150ms" }}>{nome}</h2>
      <p key={passo} className="copa-vinheta-contagem copa-numero h-24 text-7xl font-black text-amber-300 sm:text-8xl" aria-label={contagem}>{contagem}</p>
      <button type="button" autoFocus className="copa-vinheta-pular min-h-11 rounded-xl bg-white/10 px-4 text-sm text-white" onClick={terminar}>Pular · A ou Start</button>
    </div>
  </div>, document.body);
}
