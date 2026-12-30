import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type TipoSegredoWilddraw="bau"|"pista"|"passagem";
export type SegredoCapituloWilddraw=Ponto&{chave:string;tipo:TipoSegredoWilddraw;destino?:Ponto;revelado:boolean;aberto:boolean;progresso:number;ator?:number;abertoPor?:number};
