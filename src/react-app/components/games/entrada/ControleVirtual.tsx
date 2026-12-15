import { useEffect, useRef, useState } from "react";
import { lerAnalogico } from "@/react-app/utils/games/configControles";
import type { Direcao } from "@/react-app/utils/games/bombas";
import { useConfigControles } from "./useConfigControles";
import { vibrar, type Controles } from "./entrada";

const TAM = { p: 104, m: 128, g: 150 } as const;
const SETAS: { d: Direcao; s: string }[] = [
  { d: "cima", s: "▲" },
  { d: "baixo", s: "▼" },
  { d: "esquerda", s: "◀" },
  { d: "direita", s: "▶" },
];

/**
 * Controle virtual de toque (direcional + A + B). O direcional usa eventos de toque nativos com preventDefault, para o
 * navegador não confundir o arrasto com rolar a página (o que cancelava o toque em alguns celulares). Cada dedo é
 * acompanhado pelo seu identificador: dá para segurar a direção e apertar os botões ao mesmo tempo.
 */
export default function ControleVirtual({ controles, rotuloA = "Bomba", rotuloB = "Ação" }: { controles: Controles; rotuloA?: string; rotuloB?: string }) {
  const cfg = useConfigControles();
  const area = useRef<HTMLDivElement>(null);
  const pino = useRef<HTMLSpanElement>(null);
  const botaoA = useRef<HTMLButtonElement>(null);
  const botaoB = useRef<HTMLButtonElement>(null);
  const [ativa, setAtiva] = useState({ eixoX: 0, eixoY: 0 });
  const tam = TAM[cfg.tamanho];

  // Direcional: toque (nativo, não passivo) e mouse/caneta (pointer).
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    let dedo: number | null = null;
    const aplicar = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const raio = r.width / 2;
      let dx = x - (r.left + raio), dy = y - (r.top + raio);
      const dist = Math.hypot(dx, dy);
      const vetor = lerAnalogico(dx / raio, dy / raio);
      const d: Direcao | null = !vetor.eixoX && !vetor.eixoY ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "direita" : "esquerda") : (dy > 0 ? "baixo" : "cima");
      if (dist > raio * 0.6) { dx *= (raio * 0.6) / dist; dy *= (raio * 0.6) / dist; }
      if (pino.current) pino.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      if (vetor.eixoX !== controles.virtual.eixoX || vetor.eixoY !== controles.virtual.eixoY) {
        if (d) { vibrar(8); controles.tocarDirecao(d); controles.tocarVetor(vetor.eixoX, vetor.eixoY); }
        controles.virtual.direcao = d;
        Object.assign(controles.virtual, vetor);
        setAtiva(vetor);
      }
    };
    const soltar = () => {
      dedo = null;
      controles.virtual.direcao = null;
      controles.virtual.eixoX = controles.virtual.eixoY = 0;
      setAtiva({ eixoX: 0, eixoY: 0 });
      if (pino.current) pino.current.style.transform = "translate(-50%, -50%)";
    };
    const inicio = (e: TouchEvent) => {
      e.preventDefault();
      if (dedo !== null) return;
      const t = e.changedTouches[0];
      dedo = t.identifier;
      aplicar(t.clientX, t.clientY);
    };
    const mover = (e: TouchEvent) => {
      e.preventDefault();
      const t = Array.from(e.changedTouches).find(x => x.identifier === dedo);
      if (t) aplicar(t.clientX, t.clientY);
    };
    const fim = (e: TouchEvent) => {
      if (Array.from(e.changedTouches).some(x => x.identifier === dedo)) soltar();
    };
    let mouse = false;
    const pDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse = true;
      el.setPointerCapture(e.pointerId);
      aplicar(e.clientX, e.clientY);
    };
    const pMove = (e: PointerEvent) => { if (mouse && e.pointerType !== "touch") aplicar(e.clientX, e.clientY); };
    const pUp = (e: PointerEvent) => { if (e.pointerType !== "touch" && mouse) { mouse = false; soltar(); } };
    const opc = { passive: false } as AddEventListenerOptions;
    el.addEventListener("touchstart", inicio, opc);
    el.addEventListener("touchmove", mover, opc);
    el.addEventListener("touchend", fim);
    el.addEventListener("touchcancel", fim);
    el.addEventListener("pointerdown", pDown);
    el.addEventListener("pointermove", pMove);
    el.addEventListener("pointerup", pUp);
    el.addEventListener("pointercancel", pUp);
    el.addEventListener("lostpointercapture", pUp);
    return () => {
      el.removeEventListener("touchstart", inicio);
      el.removeEventListener("touchmove", mover);
      el.removeEventListener("touchend", fim);
      el.removeEventListener("touchcancel", fim);
      el.removeEventListener("pointerdown", pDown);
      el.removeEventListener("pointermove", pMove);
      el.removeEventListener("pointerup", pUp);
      el.removeEventListener("pointercancel", pUp);
      el.removeEventListener("lostpointercapture", pUp);
      soltar();
    };
  }, [controles, cfg.estilo]);

  // Botões A e B: o mesmo cuidado (toque nativo e mouse).
  useEffect(() => {
    const pares: [HTMLButtonElement | null, "a" | "b"][] = [[botaoA.current, "a"], [botaoB.current, "b"]];
    const limpar: (() => void)[] = [];
    for (const [el, k] of pares) {
      if (!el) continue;
      const apertar = (e: Event) => { e.preventDefault(); controles.virtual[k] = true; controles.tocar(k); vibrar(15); el.dataset.apertado = "1"; };
      const largar = () => { controles.virtual[k] = false; delete el.dataset.apertado; };
      const keyDown = (e: KeyboardEvent) => {
        if (e.code !== "Space" && e.code !== "Enter") return;
        e.stopPropagation();
        e.preventDefault();
        if (!e.repeat) apertar(e);
      };
      const keyUp = (e: KeyboardEvent) => {
        if (e.code !== "Space" && e.code !== "Enter") return;
        e.stopPropagation();
        e.preventDefault();
        largar();
      };
      const pDown = (e: PointerEvent) => { if (e.pointerType !== "touch") apertar(e); };
      const pUp = (e: PointerEvent) => { if (e.pointerType !== "touch") largar(); };
      const opc = { passive: false } as AddEventListenerOptions;
      el.addEventListener("touchstart", apertar, opc);
      el.addEventListener("touchend", largar);
      el.addEventListener("touchcancel", largar);
      el.addEventListener("pointerdown", pDown);
      el.addEventListener("pointerup", pUp);
      el.addEventListener("pointerleave", pUp);
      el.addEventListener("pointercancel", pUp);
      el.addEventListener("keydown", keyDown);
      el.addEventListener("keyup", keyUp);
      el.addEventListener("blur", largar);
      limpar.push(() => {
        el.removeEventListener("touchstart", apertar);
        el.removeEventListener("touchend", largar);
        el.removeEventListener("touchcancel", largar);
        el.removeEventListener("pointerdown", pDown);
        el.removeEventListener("pointerup", pUp);
        el.removeEventListener("pointerleave", pUp);
        el.removeEventListener("pointercancel", pUp);
        el.removeEventListener("keydown", keyDown);
        el.removeEventListener("keyup", keyUp);
        el.removeEventListener("blur", largar);
        largar();
      });
    }
    return () => limpar.forEach(f => f());
  }, [controles, cfg.tamanho, cfg.canhoto]);

  const botao = (ref: React.RefObject<HTMLButtonElement | null>, rotulo: string, letra: "A" | "B") => (
    <button ref={ref} type="button" aria-label={rotulo} data-face={letra} className="ng-pad-face">
      <span aria-hidden="true" className="ng-pad-letter">{letra}</span>
      <span aria-hidden="true" className="ng-pad-action">{rotulo}</span>
    </button>
  );

  return (
    <>
      <link rel="stylesheet" href="/games-player/gamepad-shell.css" precedence="default" />
      <div className="ng-touch-shell" data-canhoto={cfg.canhoto ? "sim" : undefined}
        style={{ "--ng-pad": String(tam) + "px" } as React.CSSProperties}>
        <div ref={area} role="group" aria-label="Direcional" className="ng-touch-dpad"
          data-analogico={cfg.estilo === "analogico" ? "" : undefined}>
          {SETAS.map(s => (
            <span key={s.d} aria-hidden="true" data-direcao={s.d}
              data-ativo={((s.d === "direita" && ativa.eixoX > 0) || (s.d === "esquerda" && ativa.eixoX < 0) || (s.d === "baixo" && ativa.eixoY > 0) || (s.d === "cima" && ativa.eixoY < 0)) ? "" : undefined}>{s.s}</span>
          ))}
          {cfg.estilo === "analogico" && <span ref={pino} aria-hidden="true" className="ng-touch-stick" style={{ transform: "translate(-50%, -50%)" }} />}
        </div>
        <div className="ng-pad-engraving" aria-hidden="true"><strong>NORD</strong><span>G A M E S</span></div>
        <div className="ng-pad-buttons" role="group" aria-label="Botões de ação">
          {botao(botaoB, rotuloB, "B")}
          {botao(botaoA, rotuloA, "A")}
        </div>
      </div>
    </>
  );
}
