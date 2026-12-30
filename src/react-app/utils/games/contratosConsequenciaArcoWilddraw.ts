import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type RotaArcoWilddraw="investigar"|"selar";
export type Alvo=Ponto&{meta:number;progresso:number};
export type ConsequenciaArcoWilddraw={capitulo:number;rota:RotaArcoWilddraw;alvos:Alvo[];concluida:boolean};
