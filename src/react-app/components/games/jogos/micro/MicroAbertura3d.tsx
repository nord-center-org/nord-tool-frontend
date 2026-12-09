import { useEffect, useRef } from "react";
import { criarVisualMicro3d } from "./VisualMicro3d";
import { criarEstadoMicro, passoMicro, type PistaMicro } from "@/react-app/utils/games/microCorrida";

const CORES = ["#38bdf8", "#fb7185", "#fbbf24", "#a78bfa"];

export default function MicroAbertura3d({ pista }: { pista: PistaMicro }) {
  const base = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const caixa = base.current;
    if (!caixa) return;
    const visual = criarVisualMicro3d(caixa, pista, CORES);
    if (!visual) return;
    const montar = () => criarEstadoMicro({ jogadores: CORES.length, modo: "copa", pista, bots: ["medio", "dificil", "medio", "facil"] });
    let estado = montar();
    for (let i = 0; i < 150; i++) estado = passoMicro(estado, []);
    const desenhar = () => visual.desenhar(estado.carros.map(c => ({
      x: c.x, y: c.y, angulo: c.angulo, turbo: c.impulsionando, fora: !c.asfalto, impacto: c.impacto,
    })));
    const resize = () => {
      const w = caixa.clientWidth, h = caixa.clientHeight;
      if (w > 0 && h > 0) { visual.redimensionar(w, h, 1); desenhar(); }
    };
    const preferencia = window.matchMedia("(prefers-reduced-motion: reduce)");
    let suspensa = false;
    const suspender = (e: Event) => { suspensa = (e as CustomEvent<boolean>).detail === true; };
    window.addEventListener("nord:f1-previa", suspender);
    let pedido = 0, anterior = performance.now(), acumulado = 0, ultimoDesenho = 0;
    const quadro = (agora: number) => {
      const dt = Math.min(65, agora - anterior);
      anterior = agora;
      if (!suspensa && !document.hidden && !preferencia.matches) {
        acumulado += dt;
        for (; acumulado >= 1000 / 60; acumulado -= 1000 / 60) {
          estado = estado.terminou ? montar() : passoMicro(estado, []);
        }
        if (agora - ultimoDesenho >= 33) { desenhar(); ultimoDesenho = agora; }
      }
      pedido = requestAnimationFrame(quadro);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(caixa); resize(); pedido = requestAnimationFrame(quadro);
    return () => { window.removeEventListener("nord:f1-previa", suspender); cancelAnimationFrame(pedido); ro.disconnect(); visual.destruir(); };
  }, [pista]);
  return <div ref={base} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" data-previa-corrida />;
}
