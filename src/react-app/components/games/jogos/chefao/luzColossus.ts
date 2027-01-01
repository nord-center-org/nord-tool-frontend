import type { TipoChefe } from "../../../../utils/games/chefao.ts";
import { criarRuido } from "../../../../utils/games/ruido.ts";

type RGB = readonly [number, number, number];
type Clima = {
  nome: string; luz: string; contorno: string; ceu: string; terra: string;
  principal: number; recorte: number; ambiente: number; exposicao: number;
  posicao: readonly [number, number, number]; cor: RGB; segunda: RGB; seed: number;
};

/** Luz por arena, original e independente das regras do chefe. */
export const CLIMAS_COLOSSUS = {
  golem: { nome: "Fornalha ancestral", luz: "#ffdda8", contorno: "#90c6ff", ceu: "#e9dcbb", terra: "#493d40", principal: 2.8, recorte: 1.1, ambiente: 1.18, exposicao: 1.02, posicao: [-10, 9, 17], cor: [255, 161, 71], segunda: [97, 145, 200], seed: 1619 },
  hidra: { nome: "Pântano bioluminescente", luz: "#bce8d1", contorno: "#65b5f7", ceu: "#b9cec8", terra: "#223e49", principal: 2.3, recorte: 1.38, ambiente: 1.14, exposicao: 1.00, posicao: [8, 10, 16], cor: [81, 225, 161], segunda: [74, 162, 231], seed: 1733 },
  maquina: { nome: "Núcleo arcano", luz: "#ccd7ff", contorno: "#f79acb", ceu: "#bbc4ea", terra: "#413351", principal: 2.45, recorte: 1.45, ambiente: 1.13, exposicao: 1.06, posicao: [-9, -6, 16], cor: [174, 117, 255], segunda: [83, 203, 255], seed: 1889 },
} as const satisfies Record<TipoChefe, Clima>;

export const CLIMA_COLOSSUS_W = 128;
export const CLIMA_COLOSSUS_H = 80;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const halo = (x: number, y: number, a: number, b: number, r: number) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / r ** 2);

/** Lightmap de baixa intensidade no piso: tochas, reflexos d'água e trilhas arcanas; sem mídia externa. */
export function pixelsClimaColossus(tipo: TipoChefe): Uint8Array {
  const c = CLIMAS_COLOSSUS[tipo], ruido = criarRuido(c.seed, .085, 3);
  const out = new Uint8Array(CLIMA_COLOSSUS_W * CLIMA_COLOSSUS_H * 4);
  for (let y = 0; y < CLIMA_COLOSSUS_H; y++) for (let x = 0; x < CLIMA_COLOSSUS_W; x++) {
    const u = x / (CLIMA_COLOSSUS_W - 1), v = y / (CLIMA_COLOSSUS_H - 1);
    const n = ruido(x, y), borda = Math.min(u, 1 - u, v, 1 - v);
    let a = 0, b = 0;
    if (tipo === "golem") {
      a = [.12, .50, .88].reduce((s, p) => s + halo(u, v, p, .06, .106) + halo(u, v, p, .94, .106), 0);
      b = .35 * halo(u, v, .5, .5, .48);
    } else if (tipo === "hidra") {
      a = halo(u, v, .18, .28, .30) + halo(u, v, .77, .70, .28);
      b = .38 * Math.max(0, Math.sin(u * 26 + v * 22 + n * 4)) * halo(u, v, .5, .5, .55);
    } else {
      a = Math.exp(-(((Math.hypot((u - .5) * 1.6, v - .5) - .34) / .10) ** 2));
      b = Math.exp(-((borda / .10) ** 2)) * (.50 + .50 * Math.cos((u + v) * 28 + n));
    }
    a = clamp(a * (.8 + n * .22)); b = clamp(b);
    const blend = b / Math.max(.001, a + b), j = (y * CLIMA_COLOSSUS_W + x) * 4;
    for (let i = 0; i < 3; i++) out[j + i] = Math.round(c.cor[i] * (1 - blend) + c.segunda[i] * blend);
    // O HUD e os avisos de golpe são desenhados sobre esta luz; não ocultar a arena.
    out[j + 3] = Math.round(92 * clamp(a * .73 + b * .52));
  }
  return out;
}
