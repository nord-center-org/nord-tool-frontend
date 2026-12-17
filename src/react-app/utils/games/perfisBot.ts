import type { Dificuldade } from "./bombas.ts";

/** Independent, repeatable decisions: no shared RNG, wall clock, or network state. */
export const PERFIS_BOT = {
  facil: { reacao: 18, erro: .85, ritmo: .72, iniciativa: .64 },
  medio: { reacao: 12, erro: .52, ritmo: .87, iniciativa: .80 },
  dificil: { reacao: 8, erro: .28, ritmo: .98, iniciativa: .91 },
} satisfies Record<Dificuldade, { reacao: number; erro: number; ritmo: number; iniciativa: number }>;

export function sorteBot(id: number, janela: number, canal = 0) {
  let h = Math.imul(id + 1, 0x165667b1) ^ Math.imul(janela + 1, 0x9e3779b1) ^ Math.imul(canal + 1, 0x85ebca77);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function leituraBot(passo: number, id: number, dificuldade: Dificuldade) {
  const perfil = PERFIS_BOT[dificuldade];
  const intervalo = perfil.reacao + id % 4;
  const fase = passo + id * 7;
  const janela = Math.floor(fase / intervalo);
  return { perfil, janela, reage: fase % intervalo === 0 };
}

export const limitarBot = (n: number) => Math.max(-1, Math.min(1, n));
