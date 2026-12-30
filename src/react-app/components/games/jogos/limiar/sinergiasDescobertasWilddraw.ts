import {descobertasSinergiasValidasWilddraw,SINERGIAS_WILDDRAW,type SinergiaIdWilddraw} from "../../../../utils/games/sinergiasWilddraw.ts";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";
type Consulta=Pick<Storage,"getItem">;
type Escrita=Consulta&Pick<Storage,"setItem">;
const contaValida=(id:unknown):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const chave=(id:number,fusao:SinergiaIdWilddraw)=>"nord:wilddraw:fusao:v1:"+id+":"+fusao;
export function lerSinergiasWilddraw(id?:number,storage?:Consulta):SinergiaIdWilddraw[]{
 if(!contaValida(id))return [];
 try{const loja=storage??globalThis.localStorage;return SINERGIAS_WILDDRAW.filter(f=>loja?.getItem(chave(id,f.id))==="1").map(f=>f.id);}catch{return [];}
}
export function criarRegistradorSinergiasWilddraw(id?:number,storage?:Escrita){
 const conhecidas=new Set(lerSinergiasWilddraw(id,storage));let bloqueado=!contaValida(id);
 return {observar(e:EstadoLimiar,vaga:number,partidaReal:boolean){
  if(bloqueado||!partidaReal||!contaValida(id)||e.sinergiasPoderV1!==true||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||!["batalha","ofertas","fim"].includes(e.fase))return;
  const eu=e.jogadores[vaga];if(!eu||eu.id!==vaga||eu.bot||!descobertasSinergiasValidasWilddraw(eu.fusoesV1))return;
  try{const loja=storage??globalThis.localStorage;if(!loja){bloqueado=true;return;}for(const f of eu.fusoesV1){if(conhecidas.has(f))continue;loja.setItem(chave(id,f),"1");conhecidas.add(f);}}catch{bloqueado=true;}
 }};
}
