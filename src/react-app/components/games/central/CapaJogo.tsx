import { useEffect, useRef, useState } from "react";
import type { Jogo } from "@/react-app/utils/games/catalogo";
import { desenharCapa } from "./capas";

import { CAPAS_JOGOS } from "@/react-app/utils/games/capasJogos";

/** Fallback original gerado por código, sem depender de arquivo de arte. */
export function CapaProcedural({ jogo, className = "block h-full w-full" }: { jogo: Jogo; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const w = 300, h = 400;
    c.width = w * d; c.height = h * d;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(d, d); desenharCapa(ctx, jogo, w, h);
  }, [jogo]);
  return <canvas ref={ref} role="img" aria-label={`Capa de ${jogo.nome}`} className={className} style={{ display: "block", width: "100%", height: "100%", minWidth: 0, maxWidth: "100%" }} />;
}

/** Mantém a capa normal; uma falha no arquivo monta o desenho original. */
export default function CapaJogo({ jogo, className = "" }: { jogo: Jogo; className?: string }) {
  const arte = CAPAS_JOGOS[jogo.id];
  const [arteFalhou, setArteFalhou] = useState<string | null>(null);
  const [seloFalhou, setSeloFalhou] = useState(false);
  const mostrarArte = arte && arteFalhou !== arte;
  return <div className={`relative isolate block aspect-[3/4] min-w-0 w-full [container-type:inline-size] ${className}`}>
    {mostrarArte ? <>
      <img src={arte} onError={() => setArteFalhou(arte)} alt={`Capa de ${jogo.nome}`} width={1529} height={2048} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full bg-slate-950 ${jogo.recomp ? "object-cover object-[74%_center]" : "object-contain"}`} />
      <span aria-hidden className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-[7%] pb-[10%] pt-[17%] font-black uppercase leading-tight text-white [font-size:clamp(.7rem,7cqw,2rem)]">{jogo.nome}</span>
    </> : <CapaProcedural jogo={jogo} />}
    {jogo.recomp ? <span className="absolute left-[5%] top-[5%] z-[1] rounded-md border border-amber-200/60 bg-slate-950/90 px-2 py-1 font-black tracking-[.14em] text-amber-200 [font-size:clamp(.55rem,5cqw,1rem)]">RECOMP</span>
    : seloFalhou ? <span className="absolute left-[4%] top-[4%] z-[1] rounded border border-amber-200/65 bg-slate-950/90 px-2 py-1 text-center font-black tracking-[.08em] text-amber-100 [font-size:clamp(.45rem,4.2cqw,.85rem)]">NORD EDITION</span>
    : <img src="/games-player/nord-edition.jpg" onError={() => setSeloFalhou(true)} alt="Nord Edition" width={2048} height={508} draggable={false}
      className="pointer-events-none absolute left-[4%] top-[4%] z-[1] h-auto w-[34%]"
      style={{ clipPath: "polygon(1.35% 13.4%, 30.3% 13.4%, 28.4% 5.3%, 40% 11%, 41.7% 13.4%, 58.6% 13.4%, 60% 11%, 71.6% 5.3%, 69.9% 13.4%, 98.7% 13.4%, 88.6% 84.1%, 68.8% 84.1%, 50% 94.3%, 31.1% 84.1%, 12.6% 84.1%)" }} />}
  </div>;
}
