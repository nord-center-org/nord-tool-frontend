import { useEffect, useRef } from "react";
import type { Jogo } from "@/react-app/utils/games/catalogo";
import { desenharCapa } from "./capas";

import { CAPAS_JOGOS } from "@/react-app/utils/games/capasJogos";

/** Capa do jogo desenhada em canvas (nítida em telas de alta densidade). */
export default function CapaJogo({ jogo, className = "" }: { jogo: Jogo; className?: string }) {
  const arte = CAPAS_JOGOS[jogo.id];
  const wilddraw = jogo.id === "limiar";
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
  return <div className={`relative isolate block aspect-[3/4] w-full [container-type:inline-size] ${wilddraw ? "overflow-hidden bg-[#18192c]" : ""} ${className}`}>
    {arte ? <>
      <img src={arte} alt={`Capa de ${jogo.nome}`} width={1529} height={2048} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full bg-slate-950 ${wilddraw ? "object-cover object-top" : jogo.recomp ? "object-cover object-[74%_center]" : "object-contain"}`}
        style={wilddraw ? { maskImage: "linear-gradient(to bottom, #000 0%, #000 77%, transparent 85%)" } : undefined} />
      <span aria-hidden className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-[7%] pb-[10%] pt-[17%] font-black uppercase leading-tight text-white [font-size:clamp(.7rem,7cqw,2rem)]">{jogo.nome}</span>
    </> : <canvas ref={ref} role="img" aria-label={`Capa de ${jogo.nome}`} className="block h-full w-full" />}
    {jogo.recomp ? <span className="pointer-events-none absolute left-[4%] top-[4%] z-[1] aspect-[2.87] w-[24%] overflow-hidden rounded-full">
      <img src="/games-player/recomp-gold.jpg" alt="RECOMP" width={2048} height={2048} draggable={false}
        className="absolute left-1/2 top-1/2 h-auto w-[111.6%] max-w-none -translate-x-1/2 -translate-y-1/2" />
    </span>
    : <img src="/games-player/nord-edition.jpg" alt="Nord Edition" width={2048} height={508} draggable={false}
      className="pointer-events-none absolute left-[4%] top-[4%] z-[1] h-auto w-[34%]"
      style={{ clipPath: "polygon(1.35% 13.4%, 30.3% 13.4%, 28.4% 5.3%, 40% 11%, 41.7% 13.4%, 58.6% 13.4%, 60% 11%, 71.6% 5.3%, 69.9% 13.4%, 98.7% 13.4%, 88.6% 84.1%, 68.8% 84.1%, 50% 94.3%, 31.1% 84.1%, 12.6% 84.1%)" }} />}
  </div>;
}
