import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import Mascote, { type Humor } from "@/react-app/components/auth/Mascote";
import { cenarioDoDia } from "@/react-app/components/home/cenariosCanteiro";
import CanteiroAbertura from "@/react-app/components/home/CanteiroAbertura";
import CenaObra from "@/react-app/components/home/CenaObra";
import { dataComemorativa } from "@/react-app/utils/avatar";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import { horaSaoPaulo, periodoDoDia } from "@/react-app/utils/cena";
import "./TelaPublica.css";
import { useLogoDeEntrada } from "./useLogoDeEntrada";

interface TelaPublicaProps {
  subtitulo: string;
  children: ReactNode;
  /** Expressão do mascote (o login muda conforme o campo em foco). */
  humor?: Humor;
  /** Mude o valor para o cartão tremer (ex.: a cada erro de login). */
  tremor?: number;
  semAvatar?: boolean;
  aoEncerrarAbertura?: () => void;
}

/** Moldura das telas públicas (login, criar conta, esqueci a senha): a obra animada ao fundo e o mascote no cartão. */
export default function TelaPublica({ subtitulo, children, humor = "normal", tremor = 0, semAvatar = false, aoEncerrarAbertura }: TelaPublicaProps) {
  const logo = useRef<HTMLHeadingElement>(null);
  const montagem = useRef<HTMLCanvasElement>(null);
  const piso = useRef<HTMLDivElement>(null);
  const emTransicao = !!aoEncerrarAbertura;
  useLogoDeEntrada(logo, montagem, emTransicao, aoEncerrarAbertura);
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setAgora(new Date()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  // O tremor é só uma classe que entra e sai: o cartão não é recriado (o foco e o que foi digitado ficam).
  const [tremendo, setTremendo] = useState(false);
  useEffect(() => {
    if (!tremor) return;
    setTremendo(true);
    const t = window.setTimeout(() => setTremendo(false), 500);
    return () => window.clearTimeout(t);
  }, [tremor]);
  const periodo = periodoDoDia(horaSaoPaulo(agora));
  const tema = dataComemorativa(hojeSaoPaulo(agora));
  return (
    <div className={`nt-publica-hero relative min-h-screen w-full overflow-hidden font-sans ${semAvatar ? "nt-publica-sem-avatar" : ""} ${emTransicao ? "nt-publica-em-transicao" : ""}`}>
      <CanteiroAbertura cenario={cenarioDoDia(agora)} periodo={periodo} tema={tema} publico semAtores={semAvatar} piso={semAvatar ? piso : undefined} fallback={<CenaObra periodo={periodo} tema={tema} semAtores={semAvatar} />} />
      {emTransicao && <canvas ref={montagem} className="nt-montagem-login" aria-hidden="true" />}
      {semAvatar && (
        <div className="nt-login-recorte-piso" ref={piso} aria-hidden="true">
          <svg className="nt-login-perspectiva" viewBox="0 0 1000 410" preserveAspectRatio="none" aria-hidden="true" fill="none">
            <path d="M500 0 -410 410 M500 0 -160 410 M500 0 65 410 M500 0 280 410 M500 0 500 410 M500 0 720 410 M500 0 935 410 M500 0 1160 410 M500 0 1410 410" />
            <path d="M0 46H1000 M0 79H1000 M0 125H1000 M0 191H1000 M0 284H1000 M0 409H1000" />
            <path className="nt-login-perspectiva-acento" d="M0 191h176 M824 191h176 M193 284h-33v-18 M807 284h33v-18" />
            <g className="nt-login-pulsos">
              <path pathLength={100} d="M500 0 65 410" />
              <path pathLength={100} d="M500 0 720 410" />
              <path pathLength={100} d="M500 0 1160 410" />
              <path pathLength={100} d="M0 284H1000" />
            </g>
          </svg>
        </div>
      )}
      <div className="nt-publica-layout">
        <aside className="nt-publica-call" aria-hidden="true">
          <p>NordTool · Canteiro digital</p>
          <p className="nt-publica-call-title">Sua obra, em movimento.</p>
          <p className="nt-publica-call-note">Projetos, equipes e rotina de obra em um só lugar.</p>
        </aside>
        <div className={`nt-publica-form relative ${tremendo ? "nt-tremor" : ""}`}>
          <div className="nt-cartao relative">
            {!semAvatar && <div className="nt-mascote absolute -top-[4.25rem] left-1/2 z-0" style={{ transform: "translateX(-50%)" }}>
              <Mascote humor={humor} tema={tema} />
            </div>}
            <div className="relative z-10 space-y-6 nt-publica-card rounded-3xl p-6 sm:p-8">
              <div className="nt-publica-card-head text-center">
                <img src="/icones/icone.svg?v=8" alt="" aria-hidden="true" width={56} height={56} className="nt-simbolo mx-auto mb-3 h-14 w-14 rounded-2xl shadow-lg shadow-blue-600/20 select-none" draggable={false} />
                <h1 ref={logo} className="nt-logo text-3xl font-black tracking-tight" aria-label="NordTool">
                  {[..."Nord"].map((l, i) => <span key={i} data-letra={l} aria-hidden="true" className="nt-letra text-slate-800" style={{ "--nt-chegada-atraso": `${300 + i * 60}ms`, "--nt-montagem-atraso": `${i * 29}ms` } as CSSProperties}>{l}</span>)}
                  {[..."Tool"].map((l, i) => (
                    <span key={`t${i}`} data-letra={l} aria-hidden="true" className="nt-letra bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"
                      style={{ "--nt-chegada-atraso": `${540 + i * 60}ms`, "--nt-montagem-atraso": `${(i + 4) * 29}ms` } as CSSProperties}>{l}</span>
                  ))}
                </h1>
                <p className="nt-publica-subtitulo mt-2 text-sm text-slate-500">{subtitulo}</p>
              </div>
              <div className="nt-publica-controles" inert={emTransicao}>{children}</div>
              {emTransicao && <span className="sr-only" role="status">Abrindo o NordTool</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const classeCampoPublico = "mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
export const classeRotuloPublico = "text-xs font-bold text-slate-500 uppercase tracking-wider";
export const classeBotaoPublico = "w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white font-bold py-3 text-sm shadow-md shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
