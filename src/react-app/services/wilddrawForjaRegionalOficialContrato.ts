import {uuidLojaOficial} from "./wilddrawLojaOficialContrato.ts";
import {RECEITAS_FORJA_REGIONAIS_WILDDRAW,receitaForjaRegionalWilddraw} from "../components/games/jogos/limiar/catalogoForjaRegionalWilddraw.ts";
export const VERSAO_FORJA_REGIONAL_OFICIAL="forja-regional-v1" as const;
export type PedidoForjaRegionalOficial={idOperacao:string;versao:typeof VERSAO_FORJA_REGIONAL_OFICIAL;bioma:string;revisaoBase:number};
export type OfertaForjaRegionalOficial={bioma:string;ficha:string;descoberta:boolean;fragmentos:number;sucata:number;disponivel:boolean};
export type CotacaoForjaRegionalOficial={versao:typeof VERSAO_FORJA_REGIONAL_OFICIAL;revisaoCarteira:number;moedas:number;diamantes:number;liberada:boolean;receitas:OfertaForjaRegionalOficial[]};
type Base={operacao:string;versao:typeof VERSAO_FORJA_REGIONAL_OFICIAL;bioma:string;revisaoBase:number;idempotente:boolean};
export type ReciboForjaRegionalOficial=Base&({abandonada:true;ficha:null;item:null;local:null;fragmentos:null;sucata:null;revisaoCarteira:null;moedas:null;diamantes:null}|{abandonada:false;ficha:string;item:string;local:"BOLSA"|"DEPOSITO";fragmentos:number;sucata:number;revisaoCarteira:number;moedas:number;diamantes:number});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export const biomaForjaRegionalOficial=(v:unknown):v is string=>typeof v==="string"&&!!receitaForjaRegionalWilddraw("regional-v1:"+v);
export function validarPedidoForjaRegionalOficial(v:unknown):v is PedidoForjaRegionalOficial{
 return obj(v)&&Object.keys(v).length===4&&uuidLojaOficial(v.idOperacao)&&v.versao===VERSAO_FORJA_REGIONAL_OFICIAL&&biomaForjaRegionalOficial(v.bioma)&&int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1);
}
export function validarCotacaoForjaRegionalOficial(v:unknown):CotacaoForjaRegionalOficial|undefined{
 if(!obj(v)||Object.keys(v).length!==6||v.versao!==VERSAO_FORJA_REGIONAL_OFICIAL||!int(v.revisaoCarteira)||!int(v.moedas)||!int(v.diamantes)||typeof v.liberada!=="boolean"||!Array.isArray(v.receitas)||v.receitas.length!==RECEITAS_FORJA_REGIONAIS_WILDDRAW.length)return;
 const vistas=new Set<string>(),receitas:OfertaForjaRegionalOficial[]=[];let sucata:number|undefined;
 for(const r of v.receitas){
  if(!obj(r)||Object.keys(r).length!==6||!biomaForjaRegionalOficial(r.bioma)||vistas.has(r.bioma)||r.ficha!=="forjado-"+r.bioma||typeof r.descoberta!=="boolean"||!int(r.fragmentos,0,99)||!int(r.sucata,0,99)||typeof r.disponivel!=="boolean")return;
  if(sucata!==undefined&&r.sucata!==sucata||r.disponivel!==(v.liberada&&r.descoberta&&r.fragmentos>=2&&r.sucata>=1))return;
  sucata=r.sucata;vistas.add(r.bioma);receitas.push({bioma:r.bioma,ficha:r.ficha,descoberta:r.descoberta,fragmentos:r.fragmentos,sucata,disponivel:r.disponivel});
 }
 return {versao:v.versao,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,liberada:v.liberada,receitas};
}
export function validarReciboForjaRegionalOficial(v:unknown,id:string,p?:PedidoForjaRegionalOficial):ReciboForjaRegionalOficial|undefined{
 if(!obj(v)||Object.keys(v).length!==14||!uuidLojaOficial(id)||v.operacao!==id||v.versao!==VERSAO_FORJA_REGIONAL_OFICIAL||!biomaForjaRegionalOficial(v.bioma)||!int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||typeof v.abandonada!=="boolean"||typeof v.idempotente!=="boolean")return;
 if(p&&(!validarPedidoForjaRegionalOficial(p)||p.idOperacao!==id||p.bioma!==v.bioma||p.revisaoBase!==v.revisaoBase))return;
 const b={operacao:id,versao:v.versao,bioma:v.bioma,revisaoBase:v.revisaoBase,idempotente:v.idempotente};
 if(v.abandonada){if(["ficha","item","local","fragmentos","sucata","revisaoCarteira","moedas","diamantes"].some(k=>v[k]!==null))return;
  return {...b,abandonada:true,ficha:null,item:null,local:null,fragmentos:null,sucata:null,revisaoCarteira:null,moedas:null,diamantes:null};}
 if(v.ficha!=="forjado-"+v.bioma||v.item!=="forja-regional:"+id||!(v.local==="BOLSA"||v.local==="DEPOSITO")||!int(v.fragmentos,0,97)||!int(v.sucata,0,98)||v.revisaoCarteira!==v.revisaoBase+1||!int(v.moedas)||!int(v.diamantes))return;
 return {...b,abandonada:false,ficha:v.ficha,item:v.item,local:v.local,fragmentos:v.fragmentos,sucata:v.sucata,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes};
}
