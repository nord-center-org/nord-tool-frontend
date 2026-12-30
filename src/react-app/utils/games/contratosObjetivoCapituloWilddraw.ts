import type { BiomaLimiar, Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type TipoObjetivoCapituloWilddraw="sobrevivencia"|"resgate"|"defesa"|"exploracao";
export type TemaOndaCapituloWilddraw="mista"|"fortes"|"vigias"|"emboscada";
export type Alvo=Ponto&{progresso:number;meta:number;raio:number};
export type ObjetivoCapituloWilddraw={
  tipo:TipoObjetivoCapituloWilddraw;titulo:string;objeto:string;alvos:Alvo[];
  concluido:boolean;tema:TemaOndaCapituloWilddraw;formatoBiomaV1?:BiomaLimiar;
};
