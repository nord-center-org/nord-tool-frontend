import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type TipoAcontecimentoWilddraw="fenomeno"|"cacada"|"mercador";
export type Fase="latente"|"oferta"|"ativo"|"concluido"|"expirado";
export type AcontecimentoWilddraw=Ponto&{chave:string;tipo:TipoAcontecimentoWilddraw;fase:Fase;inicio:number;expira:number;progresso:number;aceite:number;ator?:number;alvo?:number;alvoVencido?:true;premio:number;onda?:number;limiteOnda?:number};
