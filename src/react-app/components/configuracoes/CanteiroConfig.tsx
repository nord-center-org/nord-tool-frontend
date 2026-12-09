import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Clapperboard, HardHat, Maximize, Minimize, Play } from "lucide-react";
import CanteiroAbertura from "../home/CanteiroAbertura";
import { CENARIOS_CANTEIRO } from "../home/cenariosCanteiro";
import { opcoesPassagem } from "../home/passagensCanteiro";
import { DATAS, dataComemorativa, type DataComemorativa } from "../../utils/avatar";
import { hojeSaoPaulo } from "../../utils/caixinha";
import { CEU, horaSaoPaulo, periodoDoDia, type Periodo } from "../../utils/cena";

import "./CanteiroConfig.css";

const FASES = [
  ["fundacao", "Fundação"],
  ["estrutura", "Estrutura"],
  ["acabamento", "Acabamento"],
  ["entrega", "Entrega"],
] as const;

const PERIODOS: Record<Periodo, string> = { manha: "Manhã", tarde: "Tarde", noite: "Noite" };
type TemaPrevia = "hoje" | "nenhuma" | DataComemorativa;

function SeletorRapido<T extends string>({ titulo, valor, opcoes, onChange, children }: {
  titulo: string; valor: T; opcoes: readonly T[]; onChange: (v: T) => void; children: ReactNode;
}) {
  const posicao = opcoes.indexOf(valor);
  // As setas também continuam da última opção para a primeira.
  const mover = (sentido: -1 | 1) => onChange(opcoes[(posicao + sentido + opcoes.length) % opcoes.length]);
  return (
    <div className="nt-canteiro-seletor">
      <span aria-hidden="true">{titulo}</span>
      <div className="nt-canteiro-setas">
        <button type="button" aria-label={titulo + ": opção anterior"} onClick={() => mover(-1)}><ChevronLeft aria-hidden="true" size={16} /></button>
        <select aria-label={titulo} value={valor} onChange={e => onChange(e.target.value as T)}>{children}</select>
        <button type="button" aria-label={titulo + ": próxima opção"} onClick={() => mover(1)}><ChevronRight aria-hidden="true" size={16} /></button>
      </div>
    </div>
  );
}

export default function CanteiroConfig() {
  const [cenarioId, setCenarioId] = useState<string>(CENARIOS_CANTEIRO[0].id);
  const [hora, setHora] = useState<Periodo | "auto">("auto");
  const [evento, setEvento] = useState<TemaPrevia>("hoje");
  const [passagem, setPassagem] = useState(0);
  const [telaCheia, setTelaCheia] = useState(false);
  const visor = useRef<HTMLDivElement>(null);
  const abrir = useRef<HTMLButtonElement>(null);
  const fechar = useRef<HTMLButtonElement>(null);
  const voltouDoVisor = useRef(false);
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setAgora(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const saiu = () => {
      if (document.fullscreenElement !== visor.current) {
        setTelaCheia(false);
      }
    };
    document.addEventListener("fullscreenchange", saiu);
    return () => document.removeEventListener("fullscreenchange", saiu);
  }, []);

  useEffect(() => {
    if (!telaCheia) {
      if (voltouDoVisor.current) abrir.current?.focus({ preventScroll: true });
      return;
    }
    voltouDoVisor.current = true;
    fechar.current?.focus({ preventScroll: true });
    const scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = scroll; };
  }, [telaCheia]);

  async function abrirVisor() {
    const alvo = visor.current;
    if (!alvo) return;
    setTelaCheia(true);
    try {
      if (alvo.requestFullscreen) {
        await alvo.requestFullscreen();
        return;
      }
    } catch { /* Algumas WebViews não liberam a tela cheia nativa. */ }
    // Fica sobre o menu lateral do app sem desmontar o canvas.
    if (alvo.showPopover) {
      alvo.setAttribute("popover", "manual");
      try { alvo.showPopover(); }
      catch { alvo.removeAttribute("popover"); }
    }
  }

  async function fecharVisor() {
    const alvo = visor.current;
    try {
      if (alvo && document.fullscreenElement === alvo) await document.exitFullscreen();
      if (alvo?.hasAttribute("popover")) {
        alvo.hidePopover?.();
        alvo.removeAttribute("popover");
      }
    } finally {
      setTelaCheia(false);
    }
  }

  const cenario = CENARIOS_CANTEIRO.find(c => c.id === cenarioId) ?? CENARIOS_CANTEIRO[0];
  const periodo = hora === "auto" ? periodoDoDia(horaSaoPaulo(agora)) : hora;
  const comemoracaoReal = dataComemorativa(hojeSaoPaulo(agora));
  const tema = evento === "hoje" ? comemoracaoReal : evento === "nenhuma" ? null : evento;
  const passantes = opcoesPassagem(cenario);
  const passagemAtual = passagem > 0 && passantes.length > 0 ? passantes[(passagem - 1) % passantes.length] : undefined;

  function selecionarCena(id: string) {
    if (id === cenarioId) return;
    setCenarioId(id);
    setPassagem(0);
  }

  return (
    <section aria-labelledby="config-titulo-canteiro" className="space-y-5">
      <header className="flex items-start gap-3">
        <div className="shrink-0 rounded-xl bg-amber-100 p-2.5 text-amber-800"><HardHat aria-hidden="true" className="h-5 w-5" /></div>
        <div>
          <h3 id="config-titulo-canteiro" className="text-lg font-bold text-slate-900">Cenas do canteiro</h3>
          <p className="mt-1 text-sm text-slate-600">Compare as 12 cenas. Estas escolhas mudam só a prévia, não o que os outros usuários veem.</p>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
      <div id="canteiro-previa" className="scroll-mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4 xl:sticky xl:top-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-bold text-slate-700">
            Horário
            <select aria-label="Horário" value={hora} onChange={e => setHora(e.target.value as typeof hora)}
              className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-600">
              <option value="auto">Automático ({PERIODOS[periodoDoDia(horaSaoPaulo(agora))].toLowerCase()} em São Paulo)</option>
              {Object.entries(PERIODOS).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-bold text-slate-700">
            Comemoração
            <select aria-label="Comemoração" value={evento} onChange={e => setEvento(e.target.value as TemaPrevia)}
              className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-600">
              <option value="hoje">Data real ({comemoracaoReal ? DATAS[comemoracaoReal] : "sem evento"})</option>
              <option value="nenhuma">Sem evento</option>
              {Object.entries(DATAS).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
            </select>
          </label>
        </div>

        <figure aria-labelledby="canteiro-previa-nome" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div ref={visor} className="nt-canteiro-visor h-[14rem] sm:h-[20rem] xl:h-[23rem]" data-ampliado={telaCheia}
            data-previa-canteiro={cenario.id} role={telaCheia ? "dialog" : undefined}
            aria-modal={telaCheia || undefined} aria-label={telaCheia ? "Canteiro em tela cheia" : undefined}
            onKeyDown={e => {
              if (!telaCheia) return;
              if (e.key === "Escape" && document.fullscreenElement !== visor.current) {
                e.preventDefault();
                void fecharVisor();
              }
              if (e.key === "Tab") {
                const alvos = Array.from(visor.current?.querySelectorAll<HTMLElement>("button:not(:disabled), select") ?? []);
                const primeiro = alvos[0], ultimo = alvos[alvos.length - 1];
                if (primeiro && ultimo && e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
                if (primeiro && ultimo && !e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
              }
            }}>
            <CanteiroAbertura periodo={periodo} tema={tema} cenario={cenario} passagem={passagem}
              fallback={<div className="h-full w-full" aria-hidden="true" style={{ background: "linear-gradient(180deg, " + CEU[periodo].join(", ") + ")" }} />} />
            {telaCheia && (
              <>
                <div className="nt-canteiro-acoes">
                  <button type="button" className="nt-canteiro-controle" disabled={!passantes.length}
                    onClick={() => setPassagem(p => p + 1)}>
                    <Play aria-hidden="true" size={17} /> Passar uma animação
                  </button>
                  <button ref={fechar} type="button" className="nt-canteiro-controle" aria-label="Sair da tela cheia"
                    title="Sair da tela cheia" onClick={() => void fecharVisor()}><Minimize aria-hidden="true" size={18} /></button>
                </div>
                {passagemAtual && <div className="nt-canteiro-legenda" role="status">{passagemAtual.nome}</div>}
                <div className="nt-canteiro-controles-rapidos" role="group" aria-label="Controles rápidos da cena">
                  <SeletorRapido titulo="Cenário" valor={cenarioId} onChange={selecionarCena}
                    opcoes={CENARIOS_CANTEIRO.map(c => c.id)}>
                    {FASES.map(([fase,nome]) => <optgroup key={fase} label={nome}>
                      {CENARIOS_CANTEIRO.filter(c => c.fase === fase).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </optgroup>)}
                  </SeletorRapido>
                  <SeletorRapido titulo="Horário" valor={hora} onChange={setHora}
                    opcoes={["auto", "manha", "tarde", "noite"] as const}>
                    <option value="auto">Automático (São Paulo)</option>
                    {Object.entries(PERIODOS).map(([id,nome]) => <option key={id} value={id}>{nome}</option>)}
                  </SeletorRapido>
                  <SeletorRapido titulo="Comemoração" valor={evento} onChange={setEvento}
                    opcoes={["hoje", "nenhuma", ...Object.keys(DATAS) as DataComemorativa[]]}>
                    <option value="hoje">Data real</option>
                    <option value="nenhuma">Sem evento</option>
                    {Object.entries(DATAS).map(([id,nome]) => <option key={id} value={id}>{nome}</option>)}
                  </SeletorRapido>
                </div>
              </>
            )}
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-3 p-3 sm:px-4">
            <div className="min-w-0">
              <p id="canteiro-previa-nome" className="font-bold text-slate-900">{cenario.nome}</p>
              <p className="text-xs leading-relaxed text-slate-600">{PERIODOS[periodo]} · {tema ? DATAS[tema] : "Sem evento"}</p>
            </div>
            <button ref={abrir} type="button" onClick={() => void abrirVisor()}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600">
              <Maximize aria-hidden="true" className="h-4 w-4" /> Tela cheia
            </button>
            <button type="button" disabled={!passantes.length} onClick={() => setPassagem(p => p + 1)}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50">
              <Play aria-hidden="true" className="h-4 w-4" /> Passar uma animação
            </button>
            <p role="status" className="basis-full text-xs font-semibold text-slate-600">
              {passagemAtual ? "Passando: " + passagemAtual.nome : "Use o botão para alternar as passagens deste cenário."}
            </p>
          </figcaption>
        </figure>
      </div>

      <div className="space-y-4">
        <h4 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Clapperboard aria-hidden="true" className="h-4 w-4" /> Escolha um cenário</h4>
        {FASES.map(([fase, nome]) => (
          <fieldset key={fase} className="min-w-0 space-y-2 rounded-xl border border-slate-200 px-2.5 pb-2.5">
            <legend className="px-1.5 text-sm font-bold text-slate-800">{nome}</legend>
            <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
              {CENARIOS_CANTEIRO.filter(c => c.fase === fase).map(c => (
                <button key={c.id} type="button" aria-pressed={cenario.id === c.id} onClick={() => selecionarCena(c.id)}
                  className={"min-h-14 rounded-lg border px-2.5 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-600 " +
                    (cenario.id === c.id ? "border-blue-600 bg-blue-50 text-blue-900" : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50")}>
                  <span className="block font-bold">{c.nome}</span>
                  <span className="mt-0.5 block text-xs text-slate-600">{c.descricao}</span>
                </button>
              ))}
            </div>
            <a href="#canteiro-previa" className="mt-2 inline-block rounded text-xs font-semibold text-blue-700 underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-blue-600 xl:hidden">Ver a prévia</a>
          </fieldset>
        ))}
      </div>
      </div>
    </section>
  );
}
