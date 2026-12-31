import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Gamepad2, History } from "lucide-react";
import { bibliotecaConta } from "@/react-app/games-player/bibliotecaConta";
import { bibliotecaLocal } from "@/react-app/games-player/bibliotecaLocal";
import { JOGOS_DA_VITRINE } from "@/react-app/utils/games/catalogo";
import type { JogoRecente } from "@/react-app/utils/games/jogosRecentes";
import ArteConsole from "./ArteConsole";
import CapaJogo from "./CapaJogo";

type Capas = Record<string, string>;
const plataforma = { nord: "Nord Games", snes: "Super Nintendo", ps2: "PlayStation 2" };
const catalogo = new Map(JOGOS_DA_VITRINE.map(jogo => ["nativo-" + jogo.id, jogo]));

function CapasRecentes({ jogo, url }: { jogo: JogoRecente; url?: string }) {
  const nativo = catalogo.get(jogo.chave);
  if (nativo) return <CapaJogo jogo={nativo} />;
  if (jogo.tipo === 'nord') return <div className="grid h-full w-full place-items-center bg-slate-900 text-cyan-200"><Gamepad2 className="size-12" /></div>;
  if (url) return <img src={url} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />;
  return <ArteConsole tipo={jogo.tipo === "ps2" ? "ps2" : "snes"} />;
}

export default function CarrosselRecentes({ dono, recentes, onAbrir }: {
  dono: string;
  recentes: readonly JogoRecente[];
  onAbrir: (jogo: JogoRecente) => void;
}) {
  const faixa = useRef<HTMLUListElement>(null);
  const [capas, setCapas] = useState<{ dono: string; lista: readonly JogoRecente[]; urls: Capas }>({ dono, lista: recentes, urls: {} });
  const [limites, setLimites] = useState({ antes: false, depois: false });

  useEffect(() => {
    if (!dono || !recentes.some(jogo => jogo.tipo !== "nord")) return;
    const ct = new AbortController();
    const urls: Capas = {};
    const mostrar = (chave: string, arquivo: Blob) => {
      if (ct.signal.aborted || !["image/jpeg", "image/png", "image/webp"].includes(arquivo.type)) return;
      urls[chave] = URL.createObjectURL(arquivo);
      setCapas({ dono, lista: recentes, urls: { ...urls } });
    };
    if (recentes.some(jogo => jogo.chave.startsWith("local-"))) {
      void bibliotecaLocal().then(store => store.listar(dono)).then(locais => {
        for (const jogo of recentes) {
          const capa = locais.find(local => "local-" + local.id === jogo.chave)?.capa;
          if (capa) mostrar(jogo.chave, capa);
        }
      }).catch(() => {});
    }
    const snes = recentes.filter(jogo => jogo.tipo === "snes" && jogo.chave.startsWith("catalogo-"));
    if (snes.length) {
      void bibliotecaConta.listar(ct.signal).then(jogos => {
        for (const jogo of snes) {
          const item = jogos?.find(entrada => "catalogo-" + entrada.id === jogo.chave);
          if (item && item.revisaoCapa > 0) void bibliotecaConta.capa(item.id, ct.signal)
            .then(arquivo => mostrar(jogo.chave, arquivo)).catch(() => {});
        }
      }).catch(() => {});
    }
    return () => { ct.abort(); Object.values(urls).forEach(url => URL.revokeObjectURL(url)); };
  }, [dono, recentes]);

  useEffect(() => {
    const lista = faixa.current;
    if (!lista) return;
    const atualizar = () => setLimites({
      antes: lista.scrollLeft > 2,
      depois: lista.scrollWidth - lista.clientWidth - lista.scrollLeft > 2,
    });
    atualizar();
    lista.addEventListener("scroll", atualizar, { passive: true });
    const medir = new ResizeObserver(atualizar);
    medir.observe(lista);
    return () => { lista.removeEventListener("scroll", atualizar); medir.disconnect(); };
  }, [recentes.length]);

  function navegar(direcao: number, extremo = false) {
    const lista = faixa.current;
    if (!lista) return;
    const reducao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reducao ? "auto" : "smooth";
    const primeiro = lista.children[0] as HTMLElement | undefined;
    const segundo = lista.children[1] as HTMLElement | undefined;
    if (extremo) lista.scrollTo({ left: direcao < 0 ? 0 : lista.scrollWidth, behavior });
    else if (primeiro && segundo) lista.scrollBy({ left: direcao * (segundo.offsetLeft - primeiro.offsetLeft), behavior });
  }

  function peloTeclado(e: KeyboardEvent<HTMLUListElement>) {
    const extremo = e.key === "Home" || e.key === "End";
    if (!extremo && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const direcao = e.key === "Home" || e.key === "ArrowLeft" ? -1 : 1;
    const jogos = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const atual = jogos.indexOf(document.activeElement as HTMLButtonElement);
    if (atual !== -1) {
      const proximo = extremo ? (direcao < 0 ? 0 : jogos.length - 1) : Math.max(0, Math.min(jogos.length - 1, atual + direcao));
      jogos[proximo]?.focus();
    } else navegar(direcao, extremo);
  }

  const seta = "grid size-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:opacity-35";
  return <section aria-labelledby="games-recentes" className="min-w-0 rounded-2xl border border-cyan-300/25 bg-slate-950/80 p-3 sm:p-4">
    <div className="flex items-center justify-between gap-2">
      <h2 id="games-recentes" className="flex items-center gap-2 text-lg font-black text-white sm:text-xl"><History className="size-5 shrink-0 text-cyan-300" aria-hidden />Jogados recentemente</h2>
      {(limites.antes || limites.depois) && <div className="flex shrink-0 gap-1">
        <button type="button" aria-label="Jogos recentes anteriores" aria-controls="faixa-jogos-recentes" onClick={() => navegar(-1)} disabled={!limites.antes} className={seta}><ArrowLeft className="size-4" aria-hidden /></button>
        <button type="button" aria-label="Próximos jogos recentes" aria-controls="faixa-jogos-recentes" onClick={() => navegar(1)} disabled={!limites.depois} className={seta}><ArrowRight className="size-4" aria-hidden /></button>
      </div>}
    </div>
    {recentes.length>0&&<button type="button" onClick={()=>onAbrir(recentes[0])} className="mt-2 flex min-h-11 max-w-full items-center gap-2 rounded-xl bg-cyan-300 px-3 text-sm font-black text-slate-950 focus-visible:ring-2 focus-visible:ring-white"><Gamepad2 className="size-4 shrink-0" aria-hidden/><span className="min-w-0 truncate">Continuar: {recentes[0].nome}</span></button>}
    {recentes.length === 0 ? <p className="mt-1 text-sm text-white/65">Seus últimos jogos aparecem aqui.</p> :
      <ul id="faixa-jogos-recentes" role="list" aria-label="Carrossel de jogos recentes" ref={faixa} tabIndex={0} onKeyDown={peloTeclado}
        className="relative mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-lg px-0.5 pb-2 pt-0.5 focus-visible:outline-2 focus-visible:outline-cyan-300">
        {recentes.map(jogo => <li key={jogo.chave} className="w-[clamp(7rem,36vw,9rem)] shrink-0 snap-start sm:w-36">
          <button type="button" onClick={() => onAbrir(jogo)} title={jogo.nome}
            className="group w-full overflow-hidden rounded-xl border border-white/15 bg-white/5 text-left text-white transition hover:border-cyan-300/60 hover:bg-cyan-300/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-300">
            <div aria-hidden className="relative aspect-[3/4] w-full overflow-hidden bg-slate-900"><CapasRecentes jogo={jogo} url={capas.dono === dono && capas.lista === recentes ? capas.urls[jogo.chave] : undefined} /></div>
            <span className="block min-w-0 px-2 py-2">
              <span className="block truncate text-sm font-bold">{jogo.nome}</span>
              <span className="block truncate text-xs text-white/65">{plataforma[jogo.tipo]}</span>
            </span>
          </button>
        </li>)}
      </ul>}
  </section>;
}