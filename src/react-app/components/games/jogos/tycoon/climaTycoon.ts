import type {NivelQualidade} from "../../render/qualidadeNordRender.ts";
import type {PresetCor} from "../../render/posNordRender.ts";

/** A única cidade cadastrada conserva o tabuleiro e ganha luz de fim de tarde,
 * contraste de bairros e sombra de contato. Só apresentação, sem mudar economia. */
export const CLIMA_TYCOON={
  nome:"Centro da Cidade · luz de fim de tarde",fundo:["#101d29","#40576b"],tabuleiro:"#263b46",rua:"#536b78",parque:"#3e6752",praça:"#163b46",
  chave:"#ffe0af",recorte:"#a2d5ff",hemisferio:"#d8edf5",solo:"#49382d",intensidade:2.16,preencher:.77,ambiente:1.18,exposicao:1.03,
  foco:[.31,.69],cor:"quente" as PresetCor,sombra:"#15252b",
} as const;
export function perfilLuzTycoon(nivel:NivelQualidade){
  return {baixa:{pixels:520_000,dpr:1,sombra:0},media:{pixels:850_000,dpr:1.25,sombra:512},alta:{pixels:1_130_000,dpr:1.5,sombra:1024},ultra:{pixels:1_800_000,dpr:2,sombra:1024}}[nivel];
}
