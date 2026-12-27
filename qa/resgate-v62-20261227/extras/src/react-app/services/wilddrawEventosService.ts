import { apiFetch } from "./apiClient";
import type { QuadroEvento, RegrasReplay } from "../components/games/jogos/limiar/replayEventoWilddraw";

export type PremioWilddraw={id:string;nome:string;raridade:string};
export type RankingWilddraw={
  edicao:string;nome:string;disponivel:boolean;jaJogou:boolean;
  ranking:{posicao:number;nome:string;pontuacao:number}[];
  premios:(PremioWilddraw & {posicao:number})[];meusPremios:PremioWilddraw[];
};
const raiz="/games/wilddraw-eventos";
const url=(edicao:string)=>raiz+"/"+encodeURIComponent(edicao);
const post=(body:unknown):RequestInit=>({method:"POST",body:JSON.stringify(body)});
export const wilddrawEventosService={
  ranking:(edicao:string,signal?:AbortSignal)=>apiFetch<RankingWilddraw>(url(edicao),{signal,cache:"no-store"}),
  iniciar:(edicao:string)=>apiFetch<RegrasReplay & {idTentativa:string}>(url(edicao)+"/tentativas",post({})),
  finalizar:(id:string,quadros:QuadroEvento[])=>apiFetch<{pontuacao:number}>(raiz+"/tentativas/"+encodeURIComponent(id)+"/finalizar",post({quadros})),
};
