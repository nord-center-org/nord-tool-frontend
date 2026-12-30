/** Contrato fechado para trocas de itens oficiais; a conta vem apenas da sessão. */
import {fichaEquipamento} from "../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
export type OfertaComercioWilddraw={id:string;item:string|null;ficha:string;modalidade:"MERCADO"|"DIRETO";preco:number;desejada:string|null;estado:"ABERTA"|"CANCELADA"|"CONCLUIDA"|"EXPIRADA";expiraEm:string;minha:boolean;taxaVendedor:number;taxaComprador:number};
export type ItemComercioWilddraw={item:string;ficha:string;minimo:number;maximo:number;taxaPermuta:number};
export type CotacaoComercioWilddraw={revisaoCarteira:number;moedas:number;liberada:boolean;itens:ItemComercioWilddraw[];minhas:OfertaComercioWilddraw[];mercado:OfertaComercioWilddraw[]};
export type ReciboComercioWilddraw={oferta:string;operacao:string|null;papel:"VENDEDOR"|"COMPRADOR";itemEntregue:string|null;fichaEntregue:string|null;itemRecebido:string|null;fichaRecebida:string|null;preco:number;taxa:number;revisaoCarteira:number;moedas:number;ocorreuEm:string;idempotente:boolean};
export type PublicarComercioWilddraw={idOperacao:string;item:string;modalidade:"MERCADO"|"DIRETO";preco:number;desejada:string|null};
export type AceitarComercioWilddraw={idOperacao:string;revisaoBase:number;itemPermuta:string|null};
export class ErroComercioWilddraw extends Error {readonly status:number;constructor(status:number){super(status===409?"A oferta, a carteira ou a partida mudou. Atualize antes de tentar.":status===400?"Pedido ou oferta inválida.":"Resposta ainda não confirmada. Reenvie a mesma operação.");this.status=status;}}
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const exato=(v:Record<string,unknown>,ks:readonly string[])=>Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const inteiro=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export const uuidComercio=(v:unknown):v is string=>typeof v==="string"&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v);
const item=(v:unknown):v is string=>typeof v==="string"&&/^[a-z0-9:-]{1,160}$/.test(v);
const ficha=(v:unknown):v is string=>typeof v==="string"&&v.length<=100&&!!fichaEquipamento(v);
const data=(v:unknown):v is string=>typeof v==="string"&&v.length<50&&Number.isFinite(Date.parse(v));
const opcional=(fn:(v:unknown)=>boolean,v:unknown)=>v===null||fn(v);
export function validarOfertaComercioWilddraw(v:unknown):OfertaComercioWilddraw{
 if(!obj(v)||!exato(v,["id","item","ficha","modalidade","preco","desejada","estado","expiraEm","minha","taxaVendedor","taxaComprador"])||!uuidComercio(v.id)||!ficha(v.ficha)||typeof v.minha!=="boolean"||(v.minha?!item(v.item):v.item!==null)||!["MERCADO","DIRETO"].includes(String(v.modalidade))||!inteiro(v.preco,0,1e6)||!opcional(ficha,v.desejada)||!["ABERTA","CANCELADA","CONCLUIDA","EXPIRADA"].includes(String(v.estado))||!data(v.expiraEm)||!inteiro(v.taxaVendedor,1,1e6)||!inteiro(v.taxaComprador,0,1e6))throw new ErroComercioWilddraw(0);
 if(v.preco>0?(v.desejada!==null||v.taxaVendedor>=v.preco||v.taxaComprador!==0):v.modalidade!=="DIRETO"||v.desejada===null||v.desejada===v.ficha||v.taxaComprador<1)throw new ErroComercioWilddraw(0);
 return v as OfertaComercioWilddraw;
}
export function validarCotacaoComercioWilddraw(v:unknown):CotacaoComercioWilddraw{
 if(!obj(v)||!exato(v,["revisaoCarteira","moedas","liberada","itens","minhas","mercado"])||!inteiro(v.revisaoCarteira)||!inteiro(v.moedas)||typeof v.liberada!=="boolean"||!Array.isArray(v.itens)||v.itens.length>480||!Array.isArray(v.minhas)||v.minhas.length>50||!Array.isArray(v.mercado)||v.mercado.length>50)throw new ErroComercioWilddraw(0);
 const itens=v.itens.map(x=>{if(!obj(x)||!exato(x,["item","ficha","minimo","maximo","taxaPermuta"])||!item(x.item)||!ficha(x.ficha)||!inteiro(x.minimo,1,1e6)||!inteiro(x.maximo,x.minimo,1e6)||!inteiro(x.taxaPermuta,1,1e6))throw new ErroComercioWilddraw(0);return x as ItemComercioWilddraw;});
 const minhas=v.minhas.map(validarOfertaComercioWilddraw),mercado=v.mercado.map(validarOfertaComercioWilddraw);
 if(new Set(itens.map(i=>i.item)).size!==itens.length||minhas.some(o=>!o.minha)||mercado.some(o=>o.minha||o.modalidade!=="MERCADO"||o.estado!=="ABERTA")||new Set([...minhas,...mercado].map(o=>o.id)).size!==minhas.length+mercado.length)throw new ErroComercioWilddraw(0);
 return {revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,liberada:v.liberada,itens,minhas,mercado};
}
export function validarReciboComercioWilddraw(v:unknown):ReciboComercioWilddraw{
 if(!obj(v)||!exato(v,["oferta","operacao","papel","itemEntregue","fichaEntregue","itemRecebido","fichaRecebida","preco","taxa","revisaoCarteira","moedas","ocorreuEm","idempotente"])||!uuidComercio(v.oferta)||!["VENDEDOR","COMPRADOR"].includes(String(v.papel))||(v.papel==="COMPRADOR"?!uuidComercio(v.operacao):v.operacao!==null)||!opcional(item,v.itemEntregue)||!opcional(ficha,v.fichaEntregue)||!opcional(item,v.itemRecebido)||!opcional(ficha,v.fichaRecebida)||!inteiro(v.preco,0,1e6)||!inteiro(v.taxa,0,1e6)||!inteiro(v.revisaoCarteira,1)||!inteiro(v.moedas)||!data(v.ocorreuEm)||typeof v.idempotente!=="boolean")throw new ErroComercioWilddraw(0);
 if((v.itemEntregue===null)!==(v.fichaEntregue===null)||(v.itemRecebido===null)!==(v.fichaRecebida===null)||v.itemEntregue===null&&v.itemRecebido===null||v.itemRecebido!==null&&v.itemRecebido!==("troca:"+v.oferta+":"+(v.papel==="COMPRADOR"?"a":"b")))throw new ErroComercioWilddraw(0);
 if(v.preco>0?(v.papel==="COMPRADOR"?(v.itemEntregue!==null||v.taxa!==0||v.itemRecebido===null):(v.itemEntregue===null||v.itemRecebido!==null||v.taxa<1||v.taxa>=v.preco)):v.itemEntregue===null||v.itemRecebido===null||v.taxa<1)throw new ErroComercioWilddraw(0);
 return v as ReciboComercioWilddraw;
}
export function criarTransporteComercioWilddraw(op:{base:string;conta:number;credencial:()=>{conta:number;token:string}|null;fetcher?:typeof fetch;signal?:AbortSignal;aoExpirar?:()=>void}){
 const info=()=>{const c=op.credencial();if(!c?.token||c.conta!==op.conta||op.signal?.aborted)throw new ErroComercioWilddraw(0);return c;};
 const req=async(path:string,method:"GET"|"POST"="GET",corpo?:unknown)=>{
  const c=info();const atual=()=>{if(info().token!==c.token)throw new ErroComercioWilddraw(0);};
  const r=await (op.fetcher??globalThis.fetch.bind(globalThis))(op.base.replace(/\/+$/,"")+"/games/wilddraw-comercio"+path,{method,headers:{Authorization:"Bearer "+c.token,Accept:"application/json",...(corpo?{"Content-Type":"application/json"}:{})},...(corpo?{body:JSON.stringify(corpo)}:{}),cache:"no-store",redirect:"error",signal:op.signal?AbortSignal.any([op.signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});atual();if(r.status===401)op.aoExpirar?.();if(!r.ok)throw new ErroComercioWilddraw(r.status);const j:unknown=await r.json();atual();if(!obj(j)||j.nrStatus!==r.status||!Object.hasOwn(j,"body"))throw new ErroComercioWilddraw(0);return j.body;
 };
 const idSeguro=(id:string)=>{if(!uuidComercio(id))throw new ErroComercioWilddraw(400);return id;};
 return {
  cotar:async()=>validarCotacaoComercioWilddraw(await req("")),
  consultar:async(id:string)=>validarOfertaComercioWilddraw(await req("/ofertas/"+idSeguro(id))),
  historico:async()=>{const v=await req("/historico");if(!Array.isArray(v)||v.length>50)throw new ErroComercioWilddraw(0);return v.map(validarReciboComercioWilddraw);},
  publicar:async(p:PublicarComercioWilddraw)=>validarOfertaComercioWilddraw(await req("/ofertas","POST",{idOperacao:idSeguro(p.idOperacao),item:p.item,modalidade:p.modalidade,preco:p.preco,desejada:p.desejada})),
  cancelar:async(id:string)=>validarOfertaComercioWilddraw(await req("/ofertas/"+idSeguro(id)+"/cancelar","POST")),
  aceitar:async(id:string,p:AceitarComercioWilddraw)=>validarReciboComercioWilddraw(await req("/ofertas/"+idSeguro(id)+"/aceitar","POST",{idOperacao:idSeguro(p.idOperacao),revisaoBase:p.revisaoBase,itemPermuta:p.itemPermuta})),
 };
}
