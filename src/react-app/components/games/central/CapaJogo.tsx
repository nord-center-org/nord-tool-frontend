import { useEffect, useRef } from "react";
import type { Jogo } from "@/react-app/utils/games/catalogo";
import { desenharCapa } from "./capas";

const CAPAS: Readonly<Partial<Record<string, string>>> = {
  pescaria: "/games-player/capas/pescaria.jpg",
  domino: "/games-player/capas/domino.jpg",
  masmorra: "/games-player/capas/masmorra.jpg",
  mineracao: "/games-player/capas/mineracao.jpg",
  espacial: "/games-player/capas/espacial.png",
  micro: "/games-player/capas/micro.png",
  kart: "/games-player/capas/kart.png",
  cozinha: "/games-player/capas/cozinha.png",
  naval: "/games-player/capas/naval.png",
  arkanoid: "/games-player/capas/arkanoid.jpg",
  tycoon: "/games-player/capas/tycoon.jpg",
  chefao: "/games-player/capas/chefao.jpg",
  bombas: "/games-player/capas/bombas.jpg",
  horda: "/games-player/capas/horda.jpg",
  futebol: "/games-player/capas/futebol.jpg",
  coroa: "/games-player/capas/coroa.jpg",
  caos: "/games-player/capas/caos.jpg",
  run: "/games-player/capas/run.jpg",
  ritmo: "/games-player/capas/ritmo.jpg",
  batata: "/games-player/capas/batata.jpg",
  fps: "/games-player/capas/fps.jpg",
  parkour: "/games-player/capas/parkour.jpg",
  cartas: "/games-player/capas/cartas.jpg",
  torres: "/games-player/capas/torres.jpg",
  truco: "/games-player/capas/truco.jpg",
  defesa: "/games-player/capas/defesa.jpg",
  encaixe: "/games-player/capas/encaixe.jpg",
  tanques: "/games-player/capas/tanques.jpg",
  hexagonos: "/games-player/capas/hexagonos.jpg",
  fighter: "/games-player/capas/fighter.jpg",
};

/** Capa do jogo desenhada em canvas (nítida em telas de alta densidade). */
export default function CapaJogo({ jogo, className = "" }: { jogo: Jogo; className?: string }) {
  const arte = CAPAS[jogo.id];
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const w = 300, h = 400;
    c.width = w * d;
    c.height = h * d;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(d, d);
    desenharCapa(ctx, jogo, w, h);
  }, [jogo]);
  return <div className={`relative isolate block aspect-[3/4] w-full [container-type:inline-size] ${className}`}>
    {arte ? <>
      <img src={arte} alt={`Capa de ${jogo.nome}`} width={1529} height={2048} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain bg-slate-950" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-[7%] pb-[10%] pt-[17%] font-black uppercase leading-tight text-white [font-size:clamp(.7rem,7cqw,2rem)]">{jogo.nome}</span>
    </> : <canvas ref={ref} role="img" aria-label={`Capa de ${jogo.nome}`} className="block h-full w-full" />}
    <img src="/games-player/nord-edition.jpg" alt="Nord Edition" width={2048} height={508} draggable={false}
      className="pointer-events-none absolute left-[4%] top-[4%] z-[1] h-auto w-[34%]"
      style={{ clipPath: "polygon(1.35% 13.4%, 30.3% 13.4%, 28.4% 5.3%, 40% 11%, 41.7% 13.4%, 58.6% 13.4%, 60% 11%, 71.6% 5.3%, 69.9% 13.4%, 98.7% 13.4%, 88.6% 84.1%, 68.8% 84.1%, 50% 94.3%, 31.1% 84.1%, 12.6% 84.1%)" }} />
  </div>;
}
