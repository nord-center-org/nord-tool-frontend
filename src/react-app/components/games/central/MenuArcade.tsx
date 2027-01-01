import { Flag, Gauge, Settings2, UsersRound, ArrowLeftToLine, Radio, CirclePower, Layers3, Plane } from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import "./formulaCockpit.css";
import "./unoMesa.css";
import "./bombasArcade.css";
import "./aviacaoArcade.css";
import "./temaArcade.css";
import { arteComVersao, CAPAS_JOGOS } from "@/react-app/utils/games/capasJogos";
import { JOGOS } from "@/react-app/utils/games/catalogo";
import { CapaProcedural } from "./CapaJogo";
import { temaDaEntrada } from "@/react-app/utils/games/temasEntrada";

/** O Nord Kart tem menu próprio (vitrine 3D do kart, grid de largada); carrega só quando o jogo é aberto. */
const MenuKart = lazy(() => import("../jogos/kart/MenuKart"));

const comandosVoo = { online: "DECOLAR", opcoes: "AJUSTAR", salas: "RÁDIO", voltar: "SAÍDA" } as const;

type Tela = "titulo" | "rapido" | "historia" | "opcoes" | "salas";

const itens = [
  ["online", "Jogar online"],
  ["opcoes", "Opções da partida"],
  ["salas", "Salas disponíveis"],
  ["voltar", "Voltar à biblioteca"],
] as const;

const itensBombas = [itens[0], ["historia", "Modo história"], ...itens.slice(1)] as const;
const itensFormula = [["rapido", "Modo rápido"], ...itens] as const;
const itensFormulaComHistoria = [itensFormula[0], ["historia", "Modo história"], ...itens] as const;
const iconesCorrida = { rapido: Flag, historia: Gauge, online: Radio, opcoes: Settings2, salas: UsersRound, voltar: ArrowLeftToLine };
const comandos = { rapido: "START", historia: "CHAMP", online: "RADIO", opcoes: "SETUP", salas: "GRID", voltar: "PIT EXIT" };
const titulos = { rapido: "Modo rápido", historia: "Modo história", opcoes: "Opções da partida", salas: "Salas disponíveis" };

export function BotaoPaddock({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button type="button" disabled={disabled} onClick={onClick} className="f1-ignition disabled:opacity-50">
    <span className="f1-switch-cap" aria-hidden="true"><CirclePower size={21} /></span>
    <span>{children}</span>
  </button>;
}

function PecaBombas({ id }: { id: string }) {
  return <svg viewBox="0 0 56 48" aria-hidden="true">
    {id === "online" ? <>
      <path d="M31 12q-2-8 9-9" fill="none" stroke="#f6ce8b" strokeWidth="4" strokeLinecap="round" />
      <path d="m42 0 1 5 5 1-4 3 1 5-5-3-4 3 1-6-4-2 5-1z" fill="#ffed81" />
      <circle cx="26" cy="28" r="17" fill="#102339" stroke="#87c4e8" strokeWidth="2" />
      <path d="M14 27q1-8 9-10" fill="none" stroke="#edfbff" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 12h8v6h-8z" fill="#6e8cb2" />
    </> : id === "historia" ? <>
      <path d="M28 12 7 7v29l21 7 21-7V7z" fill="#fff0c5" stroke="#7c4c29" strokeWidth="2" strokeLinejoin="round" />
      <path d="M28 12v31m-13-26 7 2m-7 4 7 2m-7 4 7 2" stroke="#b57c4f" strokeWidth="2" strokeLinecap="round" />
      <path d="m37 13-4 10 5 1-4 9 11-13-6-1 3-7z" fill="#d86a29" stroke="#97463b" strokeWidth="1" />
    </> : id === "opcoes" ? <>
      <path d="m7 13 22-9 20 10v23l-22 8L7 35z" fill="#925632" stroke="#ffd798" strokeWidth="2" strokeLinejoin="round" />
      <path d="m7 13 20 9 22-8M27 22v23M9 19l15 18m0-12L9 32m21 5 16-17m-16 6 16 8" fill="none" stroke="#eab075" strokeLinecap="round" strokeWidth="3" />
    </> : id === "salas" ? <>
      <path d="M30 6h20v25H30z" fill="#b45a50" stroke="#ffb3a4" strokeWidth="2" />
      <path d="M8 15h28v27H8z" fill="#2c5277" stroke="#91dcff" strokeWidth="2" />
      <path d="M14 21h16v10H14z" fill="#152636" /><path d="M18 24v4m8-4v4m10-15h9m-9 7h9" stroke="#eafdff" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M15 41v4m14-4v4m12-16v5" stroke="#d9e8fa" strokeWidth="4" strokeLinecap="round" />
    </> : <>
      <path d="M10 43V17a17 17 0 0 1 34 0v26z" fill="#2b1a49" stroke="#c1abfc" strokeWidth="3" />
      <path d="M15 43V19a12 12 0 0 1 24 0v24" fill="none" stroke="#8059da" strokeWidth="3" />
      <path d="M35 28H20m7-6-7 6 7 6" fill="none" stroke="#f0e4ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>}
  </svg>;
}

export default function MenuArcade({ nome, arte, opcoes, online, salas, voltar, abrirOnline, cancelarOnline, tema, rapido, historia, fundoJogo, jogoId }: {
  nome: string; arte: ReactNode; opcoes: ReactNode; online: ReactNode; salas: ReactNode;
  voltar: () => void; abrirOnline: () => void; cancelarOnline: () => void; tema?: "formula" | "uno" | "bombas" | "aviacao"; rapido?: ReactNode; historia?: ReactNode; fundoJogo?: ReactNode; jogoId?: string;
}) {
  const formula = tema === "formula";
  const uno = tema === "uno";
  const bombas = tema === "bombas";
  const aviacao = tema === "aviacao";
  const identidade = jogoId && !tema ? temaDaEntrada(jogoId) : undefined;
  const kart = jogoId === "kart" && !tema;
  const opcoesMenu = formula ? historia ? itensFormulaComHistoria : itensFormula : bombas && historia ? itensBombas : itens;
  const [tela, setTela] = useState<Tela>("titulo");
  const [indice, setIndice] = useState(0);
  const [capaVooFalhou, setCapaVooFalhou] = useState(false);
  const botoes = useRef<Array<HTMLButtonElement | null>>([]);
  const painel = useRef<HTMLHeadingElement>(null);
  const atual = useRef(0);

  useEffect(() => {
    if (kart && identidade) return;
    if (tela !== "titulo") { painel.current?.focus({ preventScroll: true }); return; }
    botoes.current[atual.current]?.focus({ preventScroll: true });
    let anterior: number | null = null;
    let bloqueadoModal=false;
    const timer = window.setInterval(() => {
      const controle = Array.from(navigator.getGamepads?.() ?? []).find(p => p?.connected && p.mapping === "standard");
      if (document.querySelector("dialog[open]")) { bloqueadoModal=true;anterior=null;return; }
      if (!controle || !document.hasFocus()) { anterior = null; return; }
      const tecla = controle.buttons[12]?.pressed || (controle.axes[1] ?? 0) < -0.6 ? 1
        : controle.buttons[13]?.pressed || (controle.axes[1] ?? 0) > 0.6 ? 2
        : controle.buttons[0]?.pressed || controle.buttons[9]?.pressed ? 3 : 0;
      if(bloqueadoModal){ if(tecla===0){bloqueadoModal=false;anterior=0;} return; }
      if (anterior !== null && tecla !== anterior && tecla) {
        if (tecla === 3) botoes.current[atual.current]?.click();
        else botoes.current[(atual.current + (tecla === 1 ? -1 : 1) + opcoesMenu.length) % opcoesMenu.length]?.focus();
      }
      anterior = tecla;
    }, 70);
    return () => window.clearInterval(timer);
  }, [tela, opcoesMenu.length, kart, identidade]);

  const abrirTela = (id: Tela | "online" | "voltar") => {
    if (id === "voltar") voltar();
    else if (id === "online") abrirOnline();
    else { cancelarOnline(); setTela(id); }
  };

  const retornar = () => { cancelarOnline(); setTela("titulo"); };
  const navegarTeclado = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    botoes.current[(atual.current + (e.key === "ArrowUp" ? -1 : 1) + opcoesMenu.length) % opcoesMenu.length]?.focus();
  };

  if (kart && identidade) return (
    <Suspense fallback={<section className="fixed inset-0 z-[80] bg-[#120d22]" aria-label={`Menu de ${nome}`} />}>
      <MenuKart nome={nome} chamada={identidade.chamada} opcoes={opcoes} online={online} salas={salas} voltar={voltar} abrirOnline={abrirOnline} cancelarOnline={cancelarOnline} />
    </Suspense>
  );

  if (identidade) return (
    <section className="nord-tema fixed inset-0 z-[80] isolate overflow-y-auto" data-composicao={identidade.composicao}
      style={{ "--tema-fundo": identidade.corFundo, "--tema-painel": identidade.corPainel, "--tema-acento": identidade.corDestaque, "--tema-luz": identidade.corLuz } as CSSProperties}
      aria-label={`Menu de ${nome}`} onKeyDown={e => {
        if (e.key !== "Escape" || e.target instanceof HTMLSelectElement) return;
        e.preventDefault(); e.stopPropagation();
        if (tela === "titulo") voltar(); else retornar();
      }}>
      <div className="nord-tema__ambiente" aria-hidden="true" />
      <div className="nord-tema__estrutura">
        {tela === "titulo" ? <div className="nord-tema__conteudo">
          <header className="nord-tema__titulo">
            <p className="nord-tema__selo">Nord Games / {identidade.ambiente}</p>
            <h1>{nome}</h1>
            <p className="nord-tema__chamada">{identidade.chamada}</p>
          </header>
          <div className="nord-tema__capa">{arte}</div>
          <nav aria-label={`Comandos de ${nome}`} className="nord-tema__menu" onKeyDown={navegarTeclado}>
            {itens.map(([id,texto],i) => {
              const Icone = iconesCorrida[id];
              return <button type="button" key={id} ref={el => { botoes.current[i] = el; }}
                className="nord-tema__opcao" data-current={indice === i}
                onFocus={() => { atual.current = i; setIndice(i); }}
                onClick={() => abrirTela(id)}>
                <Icone size={17} aria-hidden="true" /><b>{texto}</b><small className="nord-tema__codigo" aria-hidden="true">{identidade.comandos[id]}</small>
              </button>;
            })}
            {online}
          </nav>
          <p className="nord-tema__rodape">↑ ↓ Selecionar · Enter / Start Confirmar</p>
        </div> : <div className="nord-tema__painel space-y-4">
          <header><p className="nord-tema__selo">{nome} / {identidade.ambiente}</p>
            <h2 ref={painel} tabIndex={-1} className="mt-2 text-xl font-black uppercase outline-none">{titulos[tela]}</h2></header>
          {tela === "opcoes" ? opcoes : salas}
          <button type="button" onClick={retornar} className="nord-tema__voltar font-mono text-sm font-bold hover:underline" data-voltar-fechar>‹ Voltar ao menu</button>
        </div>}
      </div>
    </section>
  );

  if (aviacao) return (
    <section className="aviacao-arcade fixed inset-0 z-[80] isolate overflow-y-auto" aria-label={`Menu de ${nome}`} onKeyDown={e => {
      if (e.key !== "Escape" || e.target instanceof HTMLSelectElement) return;
      e.preventDefault(); e.stopPropagation();
      if (tela === "titulo") voltar(); else retornar();
    }}>
      <div className="aviacao-arcade__fundo" aria-hidden="true" />
      <div className="aviacao-arcade__corpo">
        {tela === "titulo" ? <div className="aviacao-arcade__missao">
          <header className="aviacao-arcade__intro">
            <p>Nord Games / Arcade de naves</p>
            <h1>{nome}</h1>
            <strong>Esquadrão dos céus</strong>
          </header>
          <figure className="aviacao-arcade__arte">
            {CAPAS_JOGOS.run && !capaVooFalhou ? <img src={arteComVersao(CAPAS_JOGOS.run)} width={1529} height={2048} alt="Capa de 1945" onError={() => setCapaVooFalhou(true)} /> : <CapaProcedural jogo={JOGOS.find(j => j.id === "run")!} />}
            <figcaption><span>HANGAR • ESQUADRÃO 01</span><span>ATÉ 8 PILOTOS</span></figcaption>
          </figure>
          <nav aria-label="Comandos do hangar" className="aviacao-arcade__menu" onKeyDown={navegarTeclado}>
            {itens.map(([id,texto],i) => {
              const Icone = id === "online" ? Plane : iconesCorrida[id];
              return <button type="button" key={id} ref={el => { botoes.current[i] = el; }}
                className="aviacao-arcade__opcao" data-current={indice === i}
                onFocus={() => { atual.current = i; setIndice(i); }}
                onClick={() => abrirTela(id)}>
                <Icone size={21} aria-hidden="true" /><b>{texto}</b><small aria-hidden="true">{comandosVoo[id]}</small>
              </button>;
            })}
            {online}
          </nav>
          <p className="aviacao-arcade__rodape">↑ ↓ Selecionar · Enter / Start Confirmar</p>
        </div> : <div className="aviacao-arcade__painel space-y-4">
          <header><p className="font-mono text-xs font-bold uppercase tracking-widest text-teal-200">1945 / Hangar</p>
            <h2 ref={painel} tabIndex={-1} className="mt-2 text-xl font-black uppercase text-amber-100 outline-none">{titulos[tela]}</h2></header>
          {tela === "opcoes" ? opcoes : salas}
          <button type="button" onClick={retornar} className="aviacao-arcade__voltar font-mono text-sm font-bold hover:underline" data-voltar-fechar>‹ Voltar ao hangar</button>
        </div>}
      </div>
    </section>
  );

  return (
    <section className={`fixed inset-0 z-[80] isolate overflow-y-auto bg-black text-white ${bombas ? "arcade-bombas" : ""}`}
      aria-label={`Menu de ${nome}`} onKeyDown={e => {
        if (e.key === "Escape" && e.target instanceof Node && e.currentTarget.contains(e.target) && !(e.target instanceof HTMLSelectElement)) {
          e.preventDefault(); e.stopPropagation();
          if (tela === "titulo") voltar(); else retornar();
        }
      }}>
      {formula ? <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#0b0e17]" aria-hidden="true">
        {fundoJogo ? <>
          <div className="absolute inset-0">{fundoJogo}</div>
          <div className="absolute inset-0 bg-[linear-gradient(95deg,#0b0e17_3%,#0b0e17e8_28%,#0b0e1748_67%,#0b0e1735_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,#0b0e17d6,transparent_28%,transparent_80%,#0b0e1766)]" />
        </> : <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_84%_36%,#631920_0%,#19151e_30%,#0b0e17_70%)]" />}
        <div className="absolute -right-[27rem] bottom-[25%] h-[34rem] w-[70rem] -rotate-[28deg] rounded-[48%] border-[34px] border-red-200/5" />
        <div className="absolute -right-[21rem] bottom-[19%] h-[31rem] w-[64rem] -rotate-[28deg] rounded-[48%] border border-white/10" />
        <div className="absolute inset-x-0 top-0 h-2 [background:repeating-linear-gradient(112deg,#df293d_0px,#df293d_32px,#e7edf3_32px,#e7edf3_64px)]" />
        <div className="absolute bottom-0 right-0 h-32 w-64 opacity-[.15] [background:conic-gradient(#f4f7fa_25%,transparent_0_50%,#f4f7fa_0_75%,transparent_0)_0_0/32px_32px] [mask-image:linear-gradient(145deg,transparent_24%,#000)]" />
      </div> : uno ? <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#082d21]" aria-hidden="true">
        <div className="absolute inset-0">{fundoJogo}</div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#06171330,#061713dd)]" />
      </div> : bombas ? (tela === "titulo" && <div className="arcade-bombas__palco">{fundoJogo}</div>) : <>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,#1b1729_0%,#050507_65%)]" />
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-30 [background:repeating-linear-gradient(transparent_0px,transparent_3px,#000_4px,#000_5px)]" />
      </>}
      <div className={`mx-auto grid min-h-dvh max-w-5xl content-center gap-6 px-5 py-8 sm:px-10 ${bombas && tela === "titulo" ? "arcade-bombas__conteudo" : ""}`}>
        {formula ? <header className="mx-auto w-full max-w-2xl border-l-4 border-red-500 pl-4 sm:pl-6">
          <p className="mb-2 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[.24em] text-red-300">
            <Flag size={16} aria-hidden="true" /> Nord Games <span aria-hidden="true">/</span> Paddock
          </p>
          <h1 className={`break-words font-black uppercase italic leading-none tracking-tighter text-white ${tela === "titulo" ?
            "text-[clamp(2.5rem,12vw,7.5rem)]" : "text-[clamp(2rem,8vw,4rem)]"}`}>{nome}</h1>
          <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-300">Até 8 pilotos <span className="text-red-300">/</span> 20 circuitos</p>
        </header> : uno ? <header className="uno-menu-header">
          <p className="mb-4 font-mono text-xs font-black uppercase tracking-[.34em] text-amber-100">Nord Games / Mesa de cartas</p>
          <h1 className="uno-menu-title">{nome.toUpperCase()}</h1>
          <p className="mt-5 text-sm font-bold text-amber-100">Combine a cor ou o número. Fique sem cartas.</p>
        </header> : <header className={bombas && tela === "titulo" ? "arcade-bombas__cabecalho" : "text-center"}>
          <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[.38em] text-amber-300">Nord Games / {bombas ? "Arena" : "Arcade"}</p>
          <h1 className={tela === "titulo" ?
            "break-words font-mono text-[clamp(2rem,8vw,6rem)] font-black uppercase leading-[1.02] tracking-tight text-amber-100 [text-shadow:2px_2px_0_#b45309,4px_4px_0_#792234,6px_6px_0_#3b1222]" :
            "break-words font-mono text-2xl font-black uppercase text-amber-100 sm:text-4xl"}>{nome}</h1>
        </header>}
        {tela === "titulo" ? <>
          <div className={bombas ? "arcade-bombas__pista" : `mx-auto flex w-full max-w-2xl flex-wrap items-center gap-y-4 ${formula ? "justify-start gap-x-8" : "justify-center gap-x-10"}`}>
            {!bombas && !fundoJogo && <div aria-hidden="true" className={`relative hidden aspect-[3/4] overflow-hidden sm:block ${formula
              ? "w-36 border-2 border-red-400/50 shadow-[7px_7px_0_#6e1e2c] md:w-48"
              : "w-28 border-2 border-amber-200/30 opacity-85 shadow-[6px_6px_0_#3b1222]"}`}>{arte}</div>}
            <nav aria-label="Selecionar opção" className={`w-full max-w-[21rem] font-mono text-sm font-black uppercase sm:text-base ${formula ? "f1-wheel max-w-none" : uno ? "max-w-xl" : "sm:w-auto"}`}
              onKeyDown={e => {
                if (e.key !== "ArrowUp" && e.key !== "ArrowDown" && (!uno || (e.key !== "ArrowLeft" && e.key !== "ArrowRight"))) return;
                e.preventDefault();
                botoes.current[(atual.current + (e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1) + opcoesMenu.length) % opcoesMenu.length]?.focus();
              }}>
              {formula && <>
                <header aria-hidden="true">
                  <span className="font-mono text-[10px] tracking-[.18em] text-slate-300">VOLANTE / NORD GP</span>
                  <span className="f1-wheel-lights"><i /><i /><i /><i /><i /></span>
                </header>
                <div className="f1-wheel-readout" aria-hidden="true">
                  <b>0{indice + 1}</b><span><small className="block tracking-widest opacity-70">SELETOR DE MODO</small>{opcoesMenu[indice]?.[1]}</span>
                </div>
              </>}
              <div className={formula ? "f1-wheel-grid" : uno ? "uno-menu-hand" : bombas ? "arcade-bombas__grade" : undefined}>
              {opcoesMenu.map(([id, texto], i) => {
                const Icone = uno && id === "online" ? Layers3 : iconesCorrida[id];
                return <button key={id} ref={el => { botoes.current[i] = el; }} type="button"
                  onFocus={() => { atual.current = i; setIndice(i); }}
                  onClick={() => abrirTela(id)}
                  aria-label={texto} data-command={formula || uno || bombas ? id : undefined} data-current={formula || uno || bombas ? indice === i : undefined}
                  className={formula ? "f1-switch" : uno ? "uno-menu-card" : bombas ? "arcade-bombas__tecla" : `flex min-h-11 w-full items-center gap-3 px-2 text-left uppercase outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${indice === i ? "text-amber-300" : "text-slate-200 hover:text-amber-200"}`}>
                  {formula ? <>
                    <span className="f1-switch-cap" aria-hidden="true"><Icone size={18} /></span>
                    <span><span className="f1-switch-label">{texto}</span><span className="f1-switch-code" aria-hidden="true">{comandos[id]}</span></span>
                  </> : uno ? <><small aria-hidden="true">0{i + 1}</small><Icone aria-hidden="true" /><b>{texto}</b></> : bombas ? <><PecaBombas id={id} /><b>{texto}</b></> : <><span aria-hidden="true" className={`w-4 ${indice === i ? "" : "invisible"}`}>▸</span><span>{texto}</span></>}
                </button>;
              })}
              </div>
            </nav>
          </div>
          {online}
          <p className={`font-mono text-xs text-slate-300 ${bombas ? "arcade-bombas__rodape" : "text-center"}`}>↑ ↓ Selecionar · Enter / Start Confirmar</p>
        </> : <div className={`mx-auto w-full space-y-4 border bg-slate-950/85 p-4 sm:p-6 ${formula ? "max-w-2xl border-red-300/40 border-t-4 border-t-red-500" : "max-w-lg border-white/20"}`}>
          <h2 ref={painel} tabIndex={-1} className={`font-mono text-lg font-black uppercase outline-none ${formula ? "text-red-200" : "text-amber-200"}`}>{titulos[tela]}</h2>
          {tela === "rapido" ? rapido : tela === "historia" ? historia : tela === "opcoes" ? opcoes : salas}
          <button type="button" onClick={retornar} className={`min-h-11 font-mono text-sm font-bold hover:underline ${formula ? "text-red-200" : "text-amber-200"}`} data-voltar-fechar>‹ Voltar ao menu</button>
        </div>}
      </div>
    </section>
  );
}
