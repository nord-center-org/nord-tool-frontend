import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type EstruturaDestrutivelWilddraw=Ponto&{id:0;hp:number;max:number;r:number;quebradaEm?:number};
export type EstadoDestruicaoWilddraw={chave:string;estrutura?:EstruturaDestrutivelWilddraw};
