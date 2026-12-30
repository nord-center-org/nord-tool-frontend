import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type EstadoChefeFinalWilddraw={fase:0|1|2;ciclo:number;transicaoAte:number;escolta:number[]};
export type EspecialChefeFinalWilddraw={indice:0|1|2;origem:Ponto;alvo:Ponto;reforco:boolean};
