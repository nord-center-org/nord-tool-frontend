import type { FaseRun } from "../../../../utils/games/runGun.ts";
import { criarRuido } from "../../../../utils/games/ruido.ts";

type RGB = readonly [number, number, number];
type ClimaRun = { seed: number; alto: string; meio: string; baixo: string; halo: string; brilho: string;
  nuvemLuz: RGB; nuvemSombra: RGB; sol: string; ceu: string; terra: string; recorte: string;
  intensidade: number; ambiente: number; preenchimento: number; exposicao: number; posicao: readonly [number, number, number] };

/** Cada setor tem identidade visual própria; nenhuma propriedade da simulação é derivada daqui. */
export const CLIMAS_RUN = {
  costa: { seed: 1945, alto: "#142e50", meio: "#33748c", baixo: "#0b2540", halo: "#bde8dd", brilho: "#9fdddf",
    nuvemLuz: [231, 245, 225], nuvemSombra: [58, 103, 139], sol: "#fff1cc", ceu: "#d1f2ff", terra: "#315070",
    recorte: "#86e5ff", intensidade: 3.0, ambiente: 1.55, preenchimento: 1.0, exposicao: 1.12, posicao: [-4, 5, 8] },
  ferrovia: { seed: 879, alto: "#30243d", meio: "#965b52", baixo: "#291a35", halo: "#ffbb7c", brilho: "#ffd29a",
    nuvemLuz: [247, 198, 145], nuvemSombra: [111, 61, 80], sol: "#ffd29b", ceu: "#ffe3bc", terra: "#5c3c66",
    recorte: "#b7a8ff", intensidade: 2.9, ambiente: 1.45, preenchimento: .95, exposicao: 1.06, posicao: [5, 3, 7] },
  fortaleza: { seed: 420, alto: "#17233f", meio: "#4a547f", baixo: "#1b1630", halo: "#b9c8ff", brilho: "#c5beff",
    nuvemLuz: [197, 207, 247], nuvemSombra: [56, 60, 105], sol: "#dee9ff", ceu: "#c2d4ff", terra: "#332d56",
    recorte: "#f0b1e7", intensidade: 2.55, ambiente: 1.55, preenchimento: 1.1, exposicao: 1.08, posicao: [-2, 6, 6] },
} as const satisfies Record<FaseRun, ClimaRun>;

export const NUVEM_LARGURA_RUN = 160, NUVEM_ALTURA_RUN = 80;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const suave = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };

/** Corte de volume: densidade FBm, borda elipsoidal e iluminação por gradiente de densidade.
 * O atlas procedural é criado uma vez por setor/variante, não a cada quadro. */
export function pixelsNuvemRun(fase: FaseRun, variante: 0 | 1 | 2 | 3): Uint8ClampedArray {
  const tema = CLIMAS_RUN[fase], w = NUVEM_LARGURA_RUN, h = NUVEM_ALTURA_RUN;
  const grande = criarRuido(tema.seed + variante * 31, .038, 3);
  const detalhe = criarRuido(tema.seed + 77 + variante * 19, .092, 3);
  const densidade = (x: number, y: number) => {
    const cx = (x - (w - 1) / 2) / ((w - 1) / 2), cy = (y - (h - 1) / 2) / ((h - 1) / 2);
    const borda = suave((1 - cx * cx - cy * cy) * 1.8);
    const volume = suave(.53 + grande(x, y) * .62 + detalhe(x, y) * .24);
    return borda * volume;
  };
  const dados = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = densidade(x, y), gradiente = densidade(x - 3, y - 4) - d;
    const luz = clamp(.66 - .28 * y / h + gradiente * 3.1 + detalhe(x, y) * .10);
    const a = suave(d * 1.75) * .87, i = (y * w + x) * 4;
    for (let c = 0; c < 3; c++) dados[i + c] = tema.nuvemSombra[c] + (tema.nuvemLuz[c] - tema.nuvemSombra[c]) * luz;
    dados[i + 3] = a * 255;
  }
  return dados;
}
