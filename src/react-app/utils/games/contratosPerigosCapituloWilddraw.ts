import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type TipoPerigoWilddraw="espinhos"|"gelo"|"brasas"|"mecanismo";
export type FasePerigoWilddraw="dormindo"|"aviso"|"ativo"|"desarmado";
export type PerigoCapituloWilddraw=Ponto&{
  id:number;tipo:TipoPerigoWilddraw;raio:number;controle:Ponto;desarme:number;desarmado:boolean;atraso:number;
};
