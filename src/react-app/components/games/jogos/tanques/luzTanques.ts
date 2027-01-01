import type { ArenaTanques } from "../../../../utils/games/tanques.ts";

/** Iluminação totalmente visual, fixa por arena: não participa da simulação ou da semente do jogo. */
export const LUZ_TANQUES = {
  deserto: { clima: "sol-poeira", fundo: "#e7b66e", ceu: "#fff2ce", terra: "#75563c", sol: "#ffe1a5", recorte: "#8db8d8", intensidade: 2.65, preenchimento: .68, ambiente: 1.36, exposicao: 1.05, posicao: [-32, 54, 30] },
  neve: { clima: "aurora-fria", fundo: "#9fb7c9", ceu: "#eff9ff", terra: "#536c90", sol: "#eef5ff", recorte: "#a9cfff", intensidade: 2.05, preenchimento: .84, ambiente: 1.48, exposicao: 1.08, posicao: [19, 58, -30] },
  fabrica: { clima: "luz-industrial", fundo: "#25394a", ceu: "#b8d3dc", terra: "#394754", sol: "#d6edff", recorte: "#ffbd77", intensidade: 1.95, preenchimento: 1.05, ambiente: 1.54, exposicao: 1.13, posicao: [-22, 49, -31] },
} as const satisfies Record<ArenaTanques, { clima: string; fundo: string; ceu: string; terra: string; sol: string; recorte: string; intensidade: number; preenchimento: number; ambiente: number; exposicao: number; posicao: readonly [number, number, number] }>;

/** Nuvem atmosférica começa além do tabuleiro, inclusive num retrato estreito. */
export function nevoaTanques(distanciaCentro: number, lado: number) {
  const d = Number.isFinite(distanciaCentro) ? Math.max(0, distanciaCentro) : 0;
  const a = Number.isFinite(lado) ? Math.max(1, lado) : 1;
  return { perto: d + a * 1.2, longe: d + a * 3.4 };
}
