import type { Dificuldade } from "./bombas.ts";

/** Pequenas diferenças por vaga, reproduzíveis; não usa a hora nem o estado secreto dos adversários. */
export function perfilNpc(id: number, nivel: Dificuldade) {
  let h = Math.imul((id | 0) + 117, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h ^= h >>> 13;
  const fracao = (inicio: number) => ((h >>> inicio) & 255) / 255;
  const reacao = nivel === "dificil" ? 6 : nivel === "medio" ? 11 : 17;
  return { reacao: reacao + Math.round(fracao(8) * 6),
    cautela: fracao(16), estilo: fracao(0) * 2 - 1,
    precisao: nivel === "dificil" ? .88 : nivel === "medio" ? .68 : .46 };
}
