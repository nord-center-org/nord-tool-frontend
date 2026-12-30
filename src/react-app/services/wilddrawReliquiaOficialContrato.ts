import {ehTierReliquia,type TierReliquiaWilddraw} from "../components/games/jogos/limiar/reliquiasWilddraw.ts";
export type PremioReliquiaOficialWilddraw={id:string;nome:string;raridade:TierReliquiaWilddraw;edicao:string;tipo:"ranking"|"participacao";posicao:number|null};
export type VisaoReliquiaOficialWilddraw={premios:PremioReliquiaOficialWilddraw[];equipada:string|null;partidaAberta:boolean};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
export const idPremio=(v:unknown):v is string=>typeof v==="string"&&/^wilddraw-v2-[1-9][0-9]{0,18}-(?:[1-5]|participacao)$/.test(v);
const tiers=["lendaria","epica","rara","incomum","comum"] as const;
export function validarVisaoReliquiaOficialWilddraw(v:unknown):VisaoReliquiaOficialWilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==3||!Array.isArray(v.premios)||v.premios.length>2000||!(v.equipada===null||idPremio(v.equipada))||typeof v.partidaAberta!=="boolean")return;
 const premios:PremioReliquiaOficialWilddraw[]=[],ids=new Set<string>();
 for(const p of v.premios){
  if(!obj(p)||Object.keys(p).length!==6||!idPremio(p.id)||ids.has(p.id)||typeof p.nome!=="string"||!p.nome.trim()||p.nome.length>100||!ehTierReliquia(p.raridade)||typeof p.edicao!=="string"||! /^(mensal-20[0-9]{2}-(0[1-9]|1[012])|festival-(junino|aboboras|lanternas)-20[0-9]{2})$/.test(p.edicao)||!(p.tipo==="ranking"||p.tipo==="participacao"))return;
  if(p.tipo==="ranking"){
   if(typeof p.posicao!=="number"||!Number.isInteger(p.posicao)||p.posicao<1||p.posicao>(p.edicao.startsWith("mensal-")?3:5)||p.raridade!==tiers[p.posicao-1]||!p.id.endsWith("-"+p.posicao))return;
  }else if(p.posicao!==null||p.raridade!=="incomum"||!p.id.endsWith("-participacao"))return;
  ids.add(p.id);premios.push({id:p.id,nome:p.nome,raridade:p.raridade,edicao:p.edicao,tipo:p.tipo,posicao:p.posicao as number|null});
 }
 if(v.equipada!==null&&!ids.has(v.equipada))return;
 return {premios,equipada:v.equipada,partidaAberta:v.partidaAberta};
}
