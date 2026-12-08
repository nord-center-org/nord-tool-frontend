import { useState } from "react";
import { ArrowRight, Flag, Gamepad2, Play, Puzzle, Spade, Swords, Users } from "lucide-react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import CapaJogo from "./CapaJogo";
import { JOGOS_DA_VITRINE, type Categoria, type Jogo } from "@/react-app/utils/games/catalogo";

const COLECOES: readonly { id: string; titulo: string; icone: typeof Gamepad2; generos: readonly Categoria[]; cor: string; texto: string }[] = [
  { id: "arena", titulo: "Ação e arena", icone: Swords, generos: ["Ação", "Arena"], cor: "text-rose-200", texto: "Reflexo rápido, duelos e partidas intensas." },
  { id: "corrida", titulo: "Corrida", icone: Flag, generos: ["Corrida"], cor: "text-amber-200", texto: "Entre na pista e tente chegar na frente." },
  { id: "estrategia", titulo: "Cartas e estratégia", icone: Spade, generos: ["Cartas", "Estratégia"], cor: "text-violet-200", texto: "Planeje a próxima jogada ou arrisque um blefe." },
  { id: "coop", titulo: "Cooperativo", icone: Users, generos: ["Cooperativo"], cor: "text-emerald-200", texto: "Chame alguém para jogar do mesmo lado." },
  { id: "descobrir", titulo: "Aventura e desafios", icone: Puzzle, generos: ["Aventura", "Puzzle", "Ritmo"], cor: "text-cyan-200", texto: "Explore, resolva quebra-cabeças ou entre no ritmo." },
];

const PRATELEIRAS = COLECOES.map(colecao => ({
  ...colecao,
  jogos: JOGOS_DA_VITRINE.filter(jogo => jogo.disponivel && colecao.generos.includes(jogo.categoria)),
})).filter(colecao => colecao.jogos.length > 0);

const ATALHOS = ["truco", "bombas"].map(id => JOGOS_DA_VITRINE.find(jogo => jogo.id === id && jogo.disponivel)).filter((jogo): jogo is Jogo => Boolean(jogo));
const corrida = PRATELEIRAS.find(colecao => colecao.id === "corrida")?.jogos[0];
if (corrida) ATALHOS.push(corrida);

export default function PrateleiraGames({ bibliotecaUrl, onJogar }: { bibliotecaUrl: string; onJogar: (jogo: Jogo) => void }) {
  const [ativa, setAtiva] = useState("arena");
  const reduzMovimento = useReducedMotion();
  const selecao = PRATELEIRAS.find(colecao => colecao.id === ativa) ?? PRATELEIRAS[0];
  if (!selecao) return null;

  return (
    <div className="space-y-4">
      {ATALHOS.length > 0 && (
        <section aria-labelledby="games-atalhos" className="space-y-2">
          <h2 id="games-atalhos" className="flex items-center gap-2 text-lg font-black text-white"><Gamepad2 className="h-5 w-5 text-cyan-300" aria-hidden />Jogue agora</h2>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ATALHOS.map(jogo => (
              <li key={jogo.id} className="min-w-0">
                <button type="button" aria-label={`Abrir ${jogo.nome}`} onClick={() => onJogar(jogo)} className="group flex min-h-14 w-full min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-white/15 bg-white/10 text-left hover:border-cyan-300/60 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-cyan-300 motion-safe:transition-colors">
                  <div aria-hidden className="relative h-14 w-16 shrink-0 overflow-hidden bg-slate-900"><CapaJogo jogo={jogo} className="absolute top-1/2 -translate-y-1/2" /></div>
                  <span className="min-w-0 flex-1 py-1"><span className="block break-words text-sm font-bold text-white">{jogo.nome}</span><span className="text-xs text-white/65">{jogo.categoria}</span></span>
                  <Play className="mr-3 h-4 w-4 shrink-0 text-cyan-200" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="games-colecoes" className="space-y-4 rounded-3xl border border-white/10 bg-slate-950/65 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.24em] text-cyan-300">Escolha seu próximo jogo</p>
            <h2 id="games-colecoes" className="mt-1 text-2xl font-black text-white sm:text-3xl">Explore por categoria</h2>
          </div>
          <Link to={bibliotecaUrl} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold text-cyan-200 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-300">
            Abrir biblioteca <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div role="group" aria-label="Categorias de jogos" className="flex flex-wrap gap-2">
          {PRATELEIRAS.map(({ id, titulo, icone: Icone, cor, jogos }) => (
            <button key={id} type="button" aria-pressed={id === selecao.id} aria-controls="games-colecao-ativa" onClick={() => setAtiva(id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-bold motion-safe:transition-colors focus-visible:ring-2 focus-visible:ring-cyan-300 ${id === selecao.id ? "border-cyan-300/50 bg-cyan-400/15 text-white" : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"}`}>
              <Icone className={`h-4 w-4 ${cor}`} aria-hidden />{titulo}
              <span className="rounded-md bg-black/30 px-1.5 py-0.5 text-xs text-white/70">{jogos.length}</span>
            </button>
          ))}
        </div>
        <div id="games-colecao-ativa" className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1" aria-live="polite">
            <h3 className="text-lg font-black text-white">{selecao.titulo}</h3>
            <p className="text-sm text-white/65">{selecao.texto}</p>
          </div>
          <motion.ul
            key={selecao.id}
            initial={reduzMovimento ? false : { opacity: 0, y: 7 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduzMovimento ? 0 : 0.23, ease: "easeOut" }}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          >
            {selecao.jogos.map(jogo => (
              <li key={jogo.id} className="min-w-0">
                <button type="button" aria-label={`Jogar ${jogo.nome}`} onClick={() => onJogar(jogo)}
                  className="group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5 text-left hover:border-cyan-300/60 focus-visible:ring-2 focus-visible:ring-cyan-300 motion-safe:transition motion-safe:hover:-translate-y-1">
                  <div aria-hidden className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                    <CapaJogo jogo={jogo} className="absolute left-0 top-1/2 -translate-y-1/2" />
                    <span className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-slate-950/80 text-cyan-200 ring-1 ring-white/30">
                      <Play className="h-3 w-3" fill="currentColor" />
                    </span>
                  </div>
                  <span className="p-2.5">
                    <span className="block break-words text-sm font-bold text-white">{jogo.nome}</span>
                    <span className="mt-1 block text-xs text-white/65">{jogo.categoria} · {jogo.dimensao}</span>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        </div>
      </section>
    </div>
  );
}
