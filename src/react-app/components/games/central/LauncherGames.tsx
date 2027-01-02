import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, LibraryBig, Play, Sparkles, Users } from "lucide-react";
import { Link } from "react-router";
import CapaJogo from "./CapaJogo";
import CarrosselRecentes from './CarrosselRecentes';
import PrateleiraGames from "./PrateleiraGames";
import type { JogoRecente } from "@/react-app/utils/games/jogosRecentes";
import type { Jogo } from "@/react-app/utils/games/catalogo";

type Props = {
  destaques: readonly Jogo[];
  catalogo: readonly Jogo[];
  totalJogos: number;
  bibliotecaUrl: string;
  onAbrir: (jogo: Jogo) => void;
  dono: string;
  recentes: readonly JogoRecente[];
  onAbrirRecente: (jogo: JogoRecente) => void;
  copa?: ReactNode;
};

/** Rotação manual: funciona sem hover e não rouba o foco nem muda o jogo durante a leitura. */
export default function LauncherGames({ destaques, catalogo, totalJogos, bibliotecaUrl, onAbrir, dono, recentes, onAbrirRecente, copa }: Props) {
  const [id, setId] = useState<string | null>(null);
  const indice = Math.max(0, destaques.findIndex(j => j.id === id));
  const destaque = destaques[indice];
  const mudar = (delta: number) => setId(destaques[(indice + delta + destaques.length) % destaques.length]?.id ?? null);
  return (
    <div className="space-y-6">
      <CarrosselRecentes dono={dono} recentes={recentes} onAbrir={onAbrirRecente} />
      {copa}
      <section aria-labelledby="games-destaques" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="games-destaques" className="flex items-center gap-2 text-xl font-black text-white"><Sparkles className="h-5 w-5 text-lime-300" aria-hidden />Em destaque</h2>
            <p className="text-sm text-white/65">Seleção do Nord Games</p>
          </div>
          <Link to={bibliotecaUrl} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-bold text-cyan-100 ring-1 ring-white/15 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-cyan-300">
            <LibraryBig className="h-4 w-4" aria-hidden />Ver os {totalJogos} jogos
          </Link>
        </div>
        {destaque && (
          <div aria-label="Carrossel de jogos em destaque" role="group" className="overflow-hidden rounded-3xl border border-white/15 bg-slate-950/80 shadow-[0_10px_60px_rgba(0,0,0,.45)]">
            <div className="relative grid min-w-0 sm:min-h-72 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div aria-hidden className="relative h-32 overflow-hidden sm:h-auto">
                <CapaJogo jogo={destaque} className="absolute left-0 top-0 w-full -translate-y-[22%] sm:top-1/2 sm:-translate-y-1/2" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent sm:bg-gradient-to-l sm:from-slate-950 sm:via-transparent" />
              </div>
              <div className="relative flex min-w-0 flex-col justify-center gap-2 p-3 sm:gap-3 sm:p-7">
                <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-200">
                  {destaque.categoria} <span aria-hidden>•</span> {destaque.dimensao}
                  <span className="inline-flex items-center gap-1 text-white/70"><Users className="h-4 w-4" aria-hidden />{destaque.minJogadores} a {destaque.maxJogadores} jogadores</span>
                </p>
                <h3 className="break-words text-2xl font-black leading-none text-white sm:text-4xl lg:text-5xl" aria-live="polite">{destaque.nome}</h3>
                <p className="max-w-xl text-sm leading-snug text-white/80 sm:text-base sm:leading-normal">{destaque.resumo}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => onAbrir(destaque)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 font-black text-slate-950 transition hover:bg-cyan-200 focus-visible:ring-2 focus-visible:ring-white">
                    <Play className="h-5 w-5" fill="currentColor" aria-hidden />Ver jogo
                  </button>
                </div>
              </div>
            </div>
            {destaques.length > 1 && (
              <div className="flex min-w-0 items-center justify-between gap-2 border-t border-white/10 px-3 py-2 sm:px-5">
                <button type="button" onClick={() => mudar(-1)} aria-label="Destaque anterior" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-cyan-300"><ArrowLeft className="h-5 w-5" aria-hidden /></button>
                <ul aria-label="Escolher destaque" className="flex min-w-0 flex-wrap items-center justify-center gap-1">
                  {destaques.map(j => (
                    <li key={j.id}>
                      <button type="button" aria-label={`Destacar ${j.nome}`} aria-pressed={j.id === destaque.id} onClick={() => setId(j.id)}
                        className="group grid h-9 w-9 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-cyan-300">
                        <span aria-hidden className={`h-2.5 rounded-full transition-all ${j.id === destaque.id ? "w-6 bg-cyan-300" : "w-2.5 bg-slate-500 group-hover:bg-white"}`} />
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => mudar(1)} aria-label="Próximo destaque" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-cyan-300"><ArrowRight className="h-5 w-5" aria-hidden /></button>
              </div>
            )}
          </div>
        )}
      </section>
      <PrateleiraGames bibliotecaUrl={bibliotecaUrl} catalogo={catalogo} onJogar={jogo => onAbrir(jogo)} />
    </div>
  );
}
