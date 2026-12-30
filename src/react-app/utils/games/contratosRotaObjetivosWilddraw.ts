import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type IdRotaObjetivoWilddraw="ecos"|"limpar"|"resistir"|"guardiao";
export type MissaoComum=Exclude<IdRotaObjetivoWilddraw,"guardiao">;
export type EscolhaRotaWilddraw={opcoes:MissaoComum[];indice:number;autor:number};
export type RotaObjetivosWilddraw={raiz:number;atual:IdRotaObjetivoWilddraw;usados:IdRotaObjetivoWilddraw[];escolha?:EscolhaRotaWilddraw;segredos:number};
export type TipoSegredoRotaWilddraw="caçada"|"coleta"|"incursao"|"impecavel";
export type BaseJogador={id:number;abates:number;moedas:number};
export type SegredoRotaWilddraw={tipo:TipoSegredoRotaWilddraw;titulo:string;meta:number;premio:number;bases:BaseJogador[];ponto?:Ponto;revelado:boolean;ganhadores:number[]};
