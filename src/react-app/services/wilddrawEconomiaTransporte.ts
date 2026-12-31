import {ticksPrefixoCampanhaEconomiaWilddraw,type PrefixoCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaWilddraw.ts";
import type {QuadroCampanhaEconomiaWilddraw,RegrasCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/replayCampanhaEconomiaWilddraw.ts";
import {ErroTransporteSaveWilddraw,type CredencialSaveWilddraw} from "./wilddrawSaveTransporte.ts";

export type CarteiraEconomiaWilddraw={revisao:number;moedas:number;diamantes:number};
export type TicketEconomiaWilddraw={idPartida:string;versao:"campanha-inicial-v1";raiz:number;sementeCombate:number;estado:"ABERTA"|"LIQUIDADA"|"CANCELADA";epoch:number};
export type ReciboEconomiaWilddraw={partida:string;revisao:number;ticks:number;moedas:number;diamantes:number;abates:number;capituloConcluido:boolean};
export type LiquidacaoEconomiaWilddraw={recibo:ReciboEconomiaWilddraw;carteira:CarteiraEconomiaWilddraw;idempotente:boolean};
export type VinculoEconomiaWilddraw={idLease:string;epoch:number};
export type PrefixoRemotoEconomiaWilddraw={partida:string;revisao:number;idOperacao:string|null;epoch:number;ticks:number;terminalDeclarado:boolean;quadros:QuadroCampanhaEconomiaWilddraw[]};
export type OperacaoPrefixoEconomiaWilddraw={idOperacao:string;revisaoBase:number;vinculo:VinculoEconomiaWilddraw;prefixo:PrefixoCampanhaEconomiaWilddraw};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
function carteira(v:unknown):CarteiraEconomiaWilddraw|undefined{
 if(!obj(v)||!int(v.revisao)||!int(v.moedas)||!int(v.diamantes))return;
 return {revisao:v.revisao,moedas:v.moedas,diamantes:v.diamantes};
}
export function validarTicketEconomiaWilddraw(v:unknown):TicketEconomiaWilddraw|undefined{
 if(!obj(v)||!uuid(v.idPartida)||v.versao!=="campanha-inicial-v1"||!int(v.raiz,0,0xffffffff)||!int(v.sementeCombate,0,0xffffffff)
  ||!(v.estado==="ABERTA"||v.estado==="LIQUIDADA"||v.estado==="CANCELADA")||!int(v.epoch,1))return;
 return {idPartida:v.idPartida,versao:v.versao,raiz:v.raiz,sementeCombate:v.sementeCombate,estado:v.estado,epoch:v.epoch};
}
export function validarPrefixoRemotoEconomiaWilddraw(v:unknown,id:string):PrefixoRemotoEconomiaWilddraw|undefined{
 if(!obj(v)||!uuid(v.partida)||v.partida.toLowerCase()!==id.toLowerCase()||!int(v.revisao)||!int(v.epoch,1)||!int(v.ticks,0,60_000)||typeof v.terminalDeclarado!=="boolean"||ticksPrefixoCampanhaEconomiaWilddraw(v.quadros)!==v.ticks)return;
 if(v.revisao===0?(v.idOperacao!==null||v.ticks!==0||v.terminalDeclarado):(!uuid(v.idOperacao)||v.ticks===0))return;
 return {partida:v.partida,revisao:v.revisao,idOperacao:v.idOperacao as string|null,epoch:v.epoch,ticks:v.ticks,terminalDeclarado:v.terminalDeclarado,quadros:v.quadros as QuadroCampanhaEconomiaWilddraw[]};
}
export function regrasDoTicketEconomiaWilddraw(t:TicketEconomiaWilddraw):RegrasCampanhaEconomiaWilddraw{
 if(!validarTicketEconomiaWilddraw(t)||t.estado!=="ABERTA")throw Error("Ticket não está aberto.");
 return {versao:t.versao,idPartida:t.idPartida.replaceAll("-","").toLowerCase(),raiz:t.raiz,sementeCombate:t.sementeCombate,bioma:"jardim",capitulo:1};
}
function liquidacao(v:unknown,id:string):LiquidacaoEconomiaWilddraw|undefined{
 if(!obj(v)||!obj(v.recibo)||typeof v.idempotente!=="boolean")return;
 const r=v.recibo,c=carteira(v.carteira);
 if(!c||!uuid(r.partida)||r.partida.toLowerCase()!==id.toLowerCase()||!int(r.revisao,1,c.revisao)||!int(r.ticks,1,60_000)
  ||!int(r.moedas,0,1_000_000)||!int(r.diamantes,0,1_000_000)||!int(r.abates,0,1_000_000)||typeof r.capituloConcluido!=="boolean")return;
 return {recibo:{partida:r.partida,revisao:r.revisao,ticks:r.ticks,moedas:r.moedas,diamantes:r.diamantes,abates:r.abates,capituloConcluido:r.capituloConcluido},carteira:c,idempotente:v.idempotente};
}
/** Transporte honesto: carteira ausente não é saldo zero; regras/receita nunca vêm do corpo do jogador. */
export function criarTransporteEconomiaWilddraw(op:{base:string;conta:number;credencial:()=>CredencialSaveWilddraw|null;fetcher?:typeof fetch;aoExpirar?:()=>void}){
 const fetcher=op.fetcher??globalThis.fetch.bind(globalThis),base=op.base.replace(/\/+$/,"")+"/games/wilddraw-economia";
 function credencial(){const c=op.credencial();if(!int(op.conta,1)||!c||c.conta!==op.conta||!c.token)throw new ErroTransporteSaveWilddraw("sessao");return c;}
 function caminho(id:string){if(!uuid(id))throw new ErroTransporteSaveWilddraw("resposta");return "/partidas/"+encodeURIComponent(id);}
 function vinculo(v:VinculoEconomiaWilddraw){if(!uuid(v.idLease)||!int(v.epoch,1))throw new ErroTransporteSaveWilddraw("resposta");return {idLease:v.idLease,epoch:v.epoch};}
 async function req<T>(path:string,method:string,parse:(v:unknown)=>T|undefined,dados?:unknown,signal?:AbortSignal):Promise<T>{
  const c=credencial(),headers=new Headers({Authorization:"Bearer "+c.token,Accept:"application/json"});
  if(dados!==undefined)headers.set("Content-Type","application/json");
  const r=await fetcher(base+path,{method,headers,cache:"no-store",redirect:"error",signal,...(dados===undefined?{}:{body:JSON.stringify(dados)})});
  credencial();
  if(r.status===401){op.aoExpirar?.();throw new ErroTransporteSaveWilddraw("sessao",401);}
  if(r.status===404||r.status===503)throw new ErroTransporteSaveWilddraw("indisponivel",r.status);
  if(!r.ok)throw new ErroTransporteSaveWilddraw("http",r.status);
  const j:unknown=await r.json().catch(()=>null);credencial();
  if(!obj(j)||j.nrStatus!==r.status||!Object.hasOwn(j,"body"))throw new ErroTransporteSaveWilddraw("resposta",r.status);
  const parsed=parse(j.body);if(parsed===undefined)throw new ErroTransporteSaveWilddraw("resposta",r.status);return parsed;
 }
 const ticketId=(id:string)=>(v:unknown)=>{const t=validarTicketEconomiaWilddraw(v);return t?.idPartida.toLowerCase()===id.toLowerCase()?t:undefined;};
 return {
  carteira:(signal?:AbortSignal)=>req("/carteira","GET",carteira,undefined,signal),
  aberta:(signal?:AbortSignal)=>req("/partidas/aberta","GET",v=>v===null?null:validarTicketEconomiaWilddraw(v),undefined,signal),
  consultar:(id:string,signal?:AbortSignal)=>req(caminho(id),"GET",ticketId(id),undefined,signal),
  recibo:(id:string,signal?:AbortSignal)=>req(caminho(id)+"/recibo","GET",v=>liquidacao(v,id),undefined,signal),
  prefixo:(id:string,signal?:AbortSignal)=>req(caminho(id)+"/prefixo","GET",v=>validarPrefixoRemotoEconomiaWilddraw(v,id),undefined,signal),
  guardarPrefixo:(id:string,p:OperacaoPrefixoEconomiaWilddraw,signal?:AbortSignal)=>{
   if(!uuid(p.idOperacao)||!int(p.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||!int(p.prefixo.ticks,1,60_000)||ticksPrefixoCampanhaEconomiaWilddraw(p.prefixo.quadros)!==p.prefixo.ticks||typeof p.prefixo.terminou!=="boolean")throw new ErroTransporteSaveWilddraw("resposta");
   return req(caminho(id)+"/prefixo","PUT",v=>validarPrefixoRemotoEconomiaWilddraw(v,id),{idOperacao:p.idOperacao,revisaoBase:p.revisaoBase,...vinculo(p.vinculo),terminalDeclarado:p.prefixo.terminou,quadros:p.prefixo.quadros},signal);
  },
  emitir:(idOperacao:string,v:VinculoEconomiaWilddraw,signal?:AbortSignal)=>{
   if(!uuid(idOperacao))throw new ErroTransporteSaveWilddraw("resposta");
   return req("/partidas","POST",validarTicketEconomiaWilddraw,{idOperacao,...vinculo(v)},signal);
  },
  transferir:(id:string,v:VinculoEconomiaWilddraw,confirmar:true,signal?:AbortSignal)=>{
   if(confirmar!==true)throw new ErroTransporteSaveWilddraw("resposta");
   return req(caminho(id)+"/transferir","POST",ticketId(id),{...vinculo(v),confirmar:true},signal);
  },
  cancelar:(id:string,v:VinculoEconomiaWilddraw,confirmar:true,signal?:AbortSignal)=>{
   if(confirmar!==true)throw new ErroTransporteSaveWilddraw("resposta");
   return req(caminho(id)+"/cancelar","POST",ticketId(id),{...vinculo(v),confirmar:true},signal);
  },
  liquidar:(id:string,v:VinculoEconomiaWilddraw,quadros:readonly QuadroCampanhaEconomiaWilddraw[],signal?:AbortSignal)=>
   req(caminho(id)+"/liquidar","POST",r=>liquidacao(r,id),{...vinculo(v),quadros},signal),
 };
}
