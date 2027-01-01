import type { PistaMicro } from "@/react-app/utils/games/microCorrida";
import type { PresetCor } from "../../render/posNordRender";

/** Direção de iluminação estática por circuito; não afeta aderência, física, hora ou resultado. */
export interface LuzMicro {
  clima: string; cor: PresetCor; sol: number; forca: number; posicao: readonly [number, number, number];
  ceu: number; terra: number; ambiente: number; adicional: number; preenchimento: number; exposicao: number;
}
const luz = (clima: string, cor: PresetCor, sol: number, forca: number, posicao: LuzMicro["posicao"], ceu: number, terra: number, ambiente: number, adicional: number, preenchimento: number, exposicao = 1): LuzMicro =>
  ({ clima, cor, sol, forca, posicao, ceu, terra, ambiente, adicional, preenchimento, exposicao });
export const LUZ_MICRO: Readonly<Record<PistaMicro, LuzMicro>> = {
  oficina: luz("luz de oficina", "neutro", 0xffecce, 2.7, [-.95, 1.25, -.8], 0xcfe6ff, 0x9b8770, 1.55, 0xa4d7ff, .44),
  cafe: luz("manhã dourada", "quente", 0xffd8a2, 2.8, [-1.3, .82, .65], 0xffedcb, 0xa87c51, 1.45, 0xbadcff, .4),
  brinquedo: luz("tarde luminosa", "vivo", 0xffedcf, 2.8, [.8, 1.3, -.7], 0xd9edff, 0x82998c, 1.5, 0x9ac7ff, .4),
  serra: luz("neblina matinal", "frio", 0xeaffff, 1.9, [-1.05, .95, -.85], 0xd6e7ef, 0x698b80, 1.75, 0xc6eaff, .35),
  dunas: luz("calor de deserto", "quente", 0xffd29b, 3.3, [-.7, 1.43, .65], 0xffeed5, 0xc99d63, 1.3, 0xc0e5ff, .35),
  porto: luz("luzes de cais ao entardecer", "quente", 0xffbe83, 2.4, [1.3, .65, -.82], 0xbadcf3, 0x5d7782, 1.65, 0x67dfff, .65),
  cerrado: luz("sol de cerrado", "vivo", 0xffe8ba, 3.1, [-1.1, 1.22, -.25], 0xd9f5df, 0xb09c65, 1.35, 0xbde7ff, .4),
  geleira: luz("claridade boreal", "frio", 0xd3edff, 2.4, [.85, 1.25, -.92], 0xd6efff, 0x788eb4, 1.65, 0xbdb4ff, .48),
  viaduto: luz("noite neon", "noturno", 0xd0e4ff, 2.2, [-.82, 1.1, .9], 0xbdc9ef, 0x8f829a, 1.65, 0xffb8ed, .7, 1.1),
  pedreira: luz("sol vermelho de pedreira", "quente", 0xffc69e, 2.9, [1.15, .95, .7], 0xffe3c8, 0xa97462, 1.42, 0xb8d4ff, .4),
  mangue: luz("umidade filtrada", "vivo", 0xe2ffbb, 2.25, [-.75, 1.14, -.8], 0xbdece0, 0x688f6e, 1.65, 0x86e9df, .45),
  vulcao: luz("crepúsculo vulcânico", "quente", 0xffa267, 2.45, [-1.28, .75, .64], 0xf1c4bd, 0x8e5443, 1.5, 0xb593ed, .57, 1.05),
  floresta: luz("sol entre copas", "vivo", 0xffe1a5, 2.55, [-.9, 1.18, .86], 0xc9eddf, 0x78936b, 1.55, 0xa1e6ff, .35),
  cidade: luz("aurora urbana", "quente", 0xffbeaf, 2.5, [1.2, .72, -.84], 0xcad6ff, 0x867da1, 1.6, 0xa3c9ff, .55),
  oceano: luz("maresia clara", "frio", 0xe9fbff, 2.85, [-.77, 1.27, -.96], 0xd8f5ff, 0x7fa0a5, 1.45, 0xffe2ac, .42),
  mina: luz("luz mineral", "quente", 0xffc78a, 2.3, [.72, .95, 1.24], 0xd7bede, 0x85666a, 1.6, 0xf5b0d4, .55),
  salina: luz("céu de sal", "frio", 0xe7f6ff, 3.1, [1.0, 1.23, .5], 0xe9f5ff, 0xb5b0a5, 1.45, 0xffd6aa, .32),
  laranjal: luz("fim de tarde do pomar", "quente", 0xffc78e, 2.8, [-1.28, .8, -.65], 0xf1e8c4, 0x92a16c, 1.5, 0xc6e8ff, .38),
  farol: luz("hora azul costeira", "frio", 0xffd0a1, 2.2, [.87, .85, -1.16], 0xb6d7ff, 0x8296a2, 1.6, 0x9bd8ff, .53),
  lunar: luz("sol lunar e luz estelar", "frio", 0xe5e5ff, 2.75, [-1.2, .88, -.66], 0xbcb9ff, 0x777b9e, 1.32, 0xffb9eb, .4, 1.04),
};
