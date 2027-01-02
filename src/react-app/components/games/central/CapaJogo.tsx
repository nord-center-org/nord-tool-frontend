import { useEffect, useRef, useState } from "react";
import type { Jogo } from "@/react-app/utils/games/catalogo";
import { desenharCapa } from "./capas";

import { arteComVersao, CAPAS_JOGOS } from "@/react-app/utils/games/capasJogos";

/** Fallback original, independente dos arquivos de arte. */
export function CapaProcedural({ jogo, className = "block h-full w-full" }: { jogo: Jogo; className?: string }) {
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
  return <canvas ref={ref} role="img" aria-label={`Capa de ${jogo.nome}`} className={className} style={{ display: "block", width: "100%", height: "100%", minWidth: 0, maxWidth: "100%" }} />;
}

/** Capa padrão intacta; em falha de rede, desenha a identidade original. */
export default function CapaJogo({ jogo, className = "", sobDemanda = false }: { jogo: Jogo; className?: string; sobDemanda?: boolean }) {
  const arte = arteComVersao(CAPAS_JOGOS[jogo.id]);
  const wilddraw = jogo.id === "limiar";
  const [arteFalhou, setArteFalhou] = useState<string | null>(null);
  const [recompFalhou, setRecompFalhou] = useState(false);
  const [editionFalhou, setEditionFalhou] = useState(false);
  const capa = useRef<HTMLDivElement>(null);
  const [entrouNaGrade, setEntrouNaGrade] = useState(false);
  const carregar = !sobDemanda || entrouNaGrade;
  useEffect(() => {
    if (!sobDemanda || entrouNaGrade || !capa.current) return;
    const alvo = capa.current;
    const raiz = alvo.closest(".ng-bib-grade-scroll");
    // Sem observador (ou fora da grade), preserva a capa normal.
    if (!raiz || typeof IntersectionObserver === "undefined") { setEntrouNaGrade(true); return; }
    const observer = new IntersectionObserver(entradas => {
      if (entradas.some(e => e.isIntersecting)) {
        setEntrouNaGrade(true);
        observer.disconnect();
      }
    }, { root: raiz, rootMargin: "0px", threshold: 0 });
    observer.observe(alvo);
    return () => observer.disconnect();
  }, [sobDemanda, entrouNaGrade]);

  return <div ref={capa} className={`relative isolate block aspect-[3/4] w-full [container-type:inline-size] ${wilddraw ? "overflow-hidden bg-[#18192c]" : ""} ${className}`}>
    {!carregar ? <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-950"><span className="absolute inset-x-0 bottom-0 px-[7%] pb-[10%] font-black uppercase leading-tight text-white [font-size:clamp(.7rem,7cqw,2rem)]">{jogo.nome}</span></div> : arte && arteFalhou !== arte ? <>
      <img src={arte} onError={() => setArteFalhou(arte)} alt={`Capa de ${jogo.nome}`} width={1529} height={2048} loading={sobDemanda ? "eager" : "lazy"} decoding="async" className={`absolute inset-0 h-full w-full bg-slate-950 ${wilddraw ? "object-cover object-top" : jogo.recomp ? "object-cover object-[74%_center]" : "object-contain"}`}
        style={wilddraw ? { maskImage: "linear-gradient(to bottom, #000 0%, #000 77%, transparent 85%)" } : undefined} />
      <span aria-hidden className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-[7%] pb-[10%] pt-[17%] font-black uppercase leading-tight text-white [font-size:clamp(.7rem,7cqw,2rem)]">{jogo.nome}</span>
    </> : <CapaProcedural jogo={jogo} />}
    {carregar && (jogo.recomp ? recompFalhou ? <span className="pointer-events-none absolute left-[4%] top-[4%] z-[1] flex aspect-[2.87] w-[24%] items-center justify-center rounded-full border border-amber-200/65 bg-slate-950/90 font-black text-amber-100 [font-size:clamp(.45rem,3.4cqw,.8rem)]">RECOMP</span> : <span className="pointer-events-none absolute left-[4%] top-[4%] z-[1] aspect-[2.87] w-[24%] overflow-hidden rounded-full">
      <img src={arteComVersao("/games-player/recomp-gold.jpg")} onError={() => setRecompFalhou(true)} alt="RECOMP" width={2048} height={2048} draggable={false}
        className="absolute left-1/2 top-1/2 h-auto w-[111.6%] max-w-none -translate-x-1/2 -translate-y-1/2" />
    </span>
    : editionFalhou ? <span className="pointer-events-none absolute left-[4%] top-[4%] z-[1] flex w-[34%] items-center justify-center rounded border border-amber-200/65 bg-slate-950/90 text-center font-black text-amber-100 [font-size:clamp(.45rem,4.2cqw,.85rem)]">NORD EDITION</span> : <img src={arteComVersao("/games-player/nord-edition.jpg")} onError={() => setEditionFalhou(true)} alt="Nord Edition" width={2048} height={508} draggable={false}
      className="pointer-events-none absolute left-[4%] top-[4%] z-[1] h-auto w-[34%]"
      style={{ clipPath: "polygon(1.35% 13.4%, 30.3% 13.4%, 28.4% 5.3%, 40% 11%, 41.7% 13.4%, 58.6% 13.4%, 60% 11%, 71.6% 5.3%, 69.9% 13.4%, 98.7% 13.4%, 88.6% 84.1%, 68.8% 84.1%, 50% 94.3%, 31.1% 84.1%, 12.6% 84.1%)" }} />)}
  </div>;
}
