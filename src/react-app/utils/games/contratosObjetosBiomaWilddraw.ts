import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type ObjetoBiomaWilddraw=Ponto&{id:number;tipo:"urna"|"altar"|"portal"|"saida";hp:number;max:number;usado:boolean;progresso:number;ator?:number};
export type EstadoObjetosWilddraw={chave:string;objetos:ObjetoBiomaWilddraw[]};
