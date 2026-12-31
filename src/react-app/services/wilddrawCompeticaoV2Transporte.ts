import {CONTRATO_COMPETICAO_WILDDRAW,lerRegraCompetitivaWilddraw,lerReservaCompetitivaWilddraw,particaoRankingWilddraw,type RegraCompetitivaWilddraw,type ReservaCompetitivaServidorWilddraw} from "../components/games/jogos/limiar/competicaoWilddraw.ts";
import {validarQuadrosCompeticaoV2Wilddraw} from "../components/games/jogos/limiar/replayCompeticaoV2Wilddraw.ts";
import type {QuadroEvento} from "../components/games/jogos/limiar/replayEventoWilddraw.ts";
import {ErroTransporteSaveWilddraw,type CredencialSaveWilddraw} from "./wilddrawSaveTransporte.ts";
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const texto=(v:unknown,max:number):v is string=>typeof v==="string"&&v.length>0&&v.length<=max;
export type PrefixoCompeticaoV2={quadros:QuadroEvento[];ticks:number;terminou:boolean};
export type PrefixoRemotoCompeticaoV2=PrefixoCompeticaoV2&{operacao:string;revisao:number};
export type PedidoPrefixoCompeticaoV2={idOperacao:string;revisaoBase:number;prefixo:PrefixoCompeticaoV2};
export type ParticaoCompeticaoV2={regra:RegraCompetitivaWilddraw;particao:string;minimoParticipacao:number;topRanking:number;ranking:{posicao:number;nome:string;pontos:number}[]};
export type PremioCompeticaoV2={particao:string;edicao:string;tipo:"ranking"|"participacao";posicao:number|null;id:string;nome:string;raridade:string};
export type VisaoCompeticaoV2={contrato:typeof CONTRATO_COMPETICAO_WILDDRAW;agoraServidor:string;edicao:string;nome:string;edicaoAtiva:boolean;usouHoje:boolean;reserva:ReservaCompetitivaServidorWilddraw|null;pontosConfirmados:number|null;particoes:ParticaoCompeticaoV2[];meusPremios:PremioCompeticaoV2[]};
export function validarPrefixoCompeticaoV2(v:unknown):v is PrefixoCompeticaoV2{
 return obj(v)&&Object.keys(v).length===3&&validarQuadrosCompeticaoV2Wilddraw(v.quadros)&&int(v.ticks,1,60000)&&v.quadros.reduce((a,q)=>a+q[0],0)===v.ticks&&typeof v.terminou==="boolean";
}
export function validarPrefixoRemotoCompeticaoV2(v:unknown):PrefixoRemotoCompeticaoV2|undefined{
 if(!obj(v)||Object.keys(v).length!==5||!uuid(v.operacao)||!int(v.revisao,1))return;
 const p={quadros:v.quadros,ticks:v.ticks,terminou:v.terminal};
 return validarPrefixoCompeticaoV2(p)?{...p,operacao:v.operacao,revisao:v.revisao}:undefined;
}
export function validarVisaoCompeticaoV2(v:unknown,conta:number,edicao:string):VisaoCompeticaoV2|undefined{
 if(!obj(v)||v.contrato!==CONTRATO_COMPETICAO_WILDDRAW||v.edicao!==edicao||!texto(v.agoraServidor,50)||!Number.isFinite(Date.parse(v.agoraServidor))||!texto(v.nome,100)||typeof v.edicaoAtiva!=="boolean"||typeof v.usouHoje!=="boolean"||!Array.isArray(v.particoes)||v.particoes.length>100||!Array.isArray(v.meusPremios)||v.meusPremios.length>10000)return;
 const reserva=v.reserva===null?null:lerReservaCompetitivaWilddraw(v.reserva);if(v.reserva!==null&&(!reserva||reserva.idUsuario!==conta||reserva.regra.edicao!==edicao))return;
 if(reserva?.situacao==="finalizada"?!int(v.pontosConfirmados,0,2147483647):v.pontosConfirmados!==null)return;
 const ps:ParticaoCompeticaoV2[]=[],vistos=new Set<string>();
 for(const p of v.particoes){
  if(!obj(p)||!texto(p.particao,512)||vistos.has(p.particao)||!int(p.minimoParticipacao,1,2147483647)||p.topRanking!==(edicao.startsWith("mensal-")?3:5)||!Array.isArray(p.ranking)||p.ranking.length>100)return;
  const regra=lerRegraCompetitivaWilddraw(p.regra);if(!regra||regra.edicao!==edicao||p.particao!==particaoRankingWilddraw(regra))return;
  const ranking:ParticaoCompeticaoV2["ranking"]=[];for(const [i,r] of p.ranking.entries()){if(!obj(r)||r.posicao!==i+1||!texto(r.nome,100)||!int(r.pontos,0,2147483647)||i>0&&r.pontos>ranking[i-1].pontos)return;ranking.push({posicao:r.posicao,nome:r.nome,pontos:r.pontos});}
  vistos.add(p.particao);ps.push({regra,particao:p.particao,minimoParticipacao:p.minimoParticipacao,topRanking:edicao.startsWith("mensal-")?3:5,ranking});
 }
 const premios:PremioCompeticaoV2[]=[];
 for(const p of v.meusPremios){if(!obj(p)||!texto(p.particao,512)||!texto(p.edicao,32)||!(p.tipo==="ranking"||p.tipo==="participacao")||!(p.tipo==="ranking"?int(p.posicao,1,p.edicao.startsWith("mensal-")?3:5):p.posicao===null)||!texto(p.id,100)||!texto(p.nome,100)||!["comum","incomum","rara","epica","lendaria"].includes(String(p.raridade)))return;
  premios.push({particao:p.particao,edicao:p.edicao,tipo:p.tipo,posicao:p.posicao as number|null,id:p.id,nome:p.nome,raridade:String(p.raridade)});
 }
 return {contrato:v.contrato,agoraServidor:v.agoraServidor,edicao,nome:v.nome,edicaoAtiva:v.edicaoAtiva,usouHoje:v.usouHoje,reserva,pontosConfirmados:v.pontosConfirmados as number|null,particoes:ps,meusPremios:premios};
}
export function iguaisQuadrosCompeticaoV2(a:readonly QuadroEvento[],b:readonly QuadroEvento[]){return JSON.stringify(a)===JSON.stringify(b);}
export function estendeQuadrosCompeticaoV2(a:readonly QuadroEvento[],b:readonly QuadroEvento[]){
 let j=0,resto=0,q:QuadroEvento|undefined;
 for(const r of a){let n=r[0];while(n>0){if(resto===0){q=b[j++];if(!q)return false;resto=q[0];}
  if(!q||r.slice(1).some((v,i)=>v!==q![i+1]))return false;const m=Math.min(n,resto);if(m<=0)return false;n-=m;resto-=m;}}
 return true;
}
export function criarTransporteCompeticaoV2(op:{base:string;conta:number;credencial:()=>CredencialSaveWilddraw|null;fetcher?:typeof fetch;aoExpirar?:()=>void}){
 const fetcher=op.fetcher??globalThis.fetch.bind(globalThis),base=op.base.replace(/\/+$/,"")+"/games/wilddraw-competicao-v2";
 function credencial(){const c=op.credencial();if(!int(op.conta,1)||!c||c.conta!==op.conta||!c.token)throw new ErroTransporteSaveWilddraw("sessao");return c;}
 async function req<T>(path:string,method:string,parse:(v:unknown)=>T|undefined,dados?:unknown,signal?:AbortSignal):Promise<T>{
  const c=credencial(),headers=new Headers({Authorization:"Bearer "+c.token,Accept:"application/json"});if(dados!==undefined)headers.set("Content-Type","application/json");
  const r=await fetcher(base+path,{method,headers,cache:"no-store",redirect:"error",signal,...(dados===undefined?{}:{body:JSON.stringify(dados)})});
  credencial();if(r.status===401){op.aoExpirar?.();throw new ErroTransporteSaveWilddraw("sessao",401);}
  if(r.status===404||r.status===503)throw new ErroTransporteSaveWilddraw("indisponivel",r.status);
  if(!r.ok)throw new ErroTransporteSaveWilddraw("http",r.status);
  const j:unknown=await r.json().catch(()=>null);credencial();if(!obj(j)||j.nrStatus!==r.status||!Object.hasOwn(j,"body"))throw new ErroTransporteSaveWilddraw("resposta",r.status);
  const v=parse(j.body);if(v===undefined)throw new ErroTransporteSaveWilddraw("resposta",r.status);return v;
 }
 const tentativa=(id:string)=>{if(!uuid(id))throw new ErroTransporteSaveWilddraw("resposta");return "/tentativas/"+id;};
 const ed=(e:string)=>{if(!texto(e,32)||!/^[a-zA-Z0-9.-]+$/.test(e))throw new ErroTransporteSaveWilddraw("resposta");return "/edicoes/"+encodeURIComponent(e);};
 const reserva=(particao:string)=> (v:unknown)=>{const r=lerReservaCompetitivaWilddraw(v);return r?.particao===particao&&r.idUsuario===op.conta?r:undefined;};
 function particaoValida(p:string){if(!texto(p,512))throw new ErroTransporteSaveWilddraw("resposta");return p;}
 return {
  visao:(e:string,s?:AbortSignal)=>req(ed(e),"GET",v=>validarVisaoCompeticaoV2(v,op.conta,e),undefined,s),
  iniciar:(e:string,p:string,s?:AbortSignal)=>req(ed(e)+"/tentativas","POST",reserva(particaoValida(p)),{particao:p},s),
  retomar:(id:string,p:string,s?:AbortSignal)=>req(tentativa(id)+"/retomar","POST",v=>{const r=reserva(particaoValida(p))(v);return r?.idTentativa===id?r:undefined;},{particao:p},s),
  prefixo:(id:string,s?:AbortSignal)=>req(tentativa(id)+"/prefixo","GET",v=>v===null?null:validarPrefixoRemotoCompeticaoV2(v),undefined,s),
  guardar:(id:string,p:PedidoPrefixoCompeticaoV2,s?:AbortSignal)=>{
   if(!uuid(p.idOperacao)||!int(p.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||!validarPrefixoCompeticaoV2(p.prefixo))throw new ErroTransporteSaveWilddraw("resposta");
   return req(tentativa(id)+"/prefixo","PUT",v=>{const r=validarPrefixoRemotoCompeticaoV2(v);return r?.operacao===p.idOperacao&&r.revisao===p.revisaoBase+1&&r.ticks===p.prefixo.ticks&&r.terminou===p.prefixo.terminou&&iguaisQuadrosCompeticaoV2(r.quadros,p.prefixo.quadros)?r:undefined;},{idOperacao:p.idOperacao,revisaoBase:p.revisaoBase,terminal:p.prefixo.terminou,quadros:p.prefixo.quadros},s);
  },
  finalizar:(id:string,p:string,q:QuadroEvento[],s?:AbortSignal)=>{
   if(!validarQuadrosCompeticaoV2Wilddraw(q))throw new ErroTransporteSaveWilddraw("resposta");
   return req(tentativa(id)+"/finalizar","POST",v=>obj(v)&&v.idTentativa===id&&v.particao===p&&int(v.pontos,0,2147483647)?{idTentativa:id,particao:p,pontos:v.pontos}:undefined,{quadros:q},s);
  },
 };
}
