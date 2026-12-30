import {uuidLojaOficial} from "./wilddrawLojaOficialContrato.ts";
import {idDescarteValido} from "./wilddrawDescarteOficialContrato.ts";
import {fichaEquipamento} from "../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {custoReforcoWilddraw,custoReforcoDiamantesWilddraw} from "../components/games/jogos/limiar/reforcosWilddraw.ts";
export const VERSAO_REFORCO_OFICIAL="reforco-v1" as const;
export type MoedaReforcoOficial="MOEDAS"|"DIAMANTES";
export type AcaoReforcoOficial={item:string;moeda:MoedaReforcoOficial};
export type PedidoReforcoOficial=AcaoReforcoOficial&{idOperacao:string;versao:typeof VERSAO_REFORCO_OFICIAL;nivelBase:number;revisaoBase:number};
export type OfertaReforcoOficial={item:string;ficha:string;nivel:number;moedas:number|null;diamantes:number|null;disponivel:boolean};
export type CotacaoReforcoOficial={versao:typeof VERSAO_REFORCO_OFICIAL;revisaoCarteira:number;moedas:number;diamantes:number;liberada:boolean;itens:OfertaReforcoOficial[]};
type Base=AcaoReforcoOficial&{operacao:string;versao:typeof VERSAO_REFORCO_OFICIAL;nivelBase:number;revisaoBase:number;idempotente:boolean};
export type ReciboReforcoOficial=Base&({abandonada:true;ficha:null;nivel:null;preco:null;revisaoCarteira:null;moedas:null;diamantes:null}|{abandonada:false;ficha:string;nivel:number;preco:number;revisaoCarteira:number;moedas:number;diamantes:number});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const moeda=(v:unknown):v is MoedaReforcoOficial=>v==="MOEDAS"||v==="DIAMANTES";
export function precoReforcoOficial(ficha:string,nivel:number,m:MoedaReforcoOficial){
 const f=fichaEquipamento(ficha);
 return f?(m==="MOEDAS"?custoReforcoWilddraw(f,nivel):custoReforcoDiamantesWilddraw(f,nivel)):undefined;
}
export function validarPedidoReforcoOficial(v:unknown):v is PedidoReforcoOficial{
 return obj(v)&&Object.keys(v).length===6&&uuidLojaOficial(v.idOperacao)&&v.versao===VERSAO_REFORCO_OFICIAL&&idDescarteValido(v.item)&&moeda(v.moeda)&&int(v.nivelBase,0,4)&&int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1);
}
export function validarCotacaoReforcoOficial(v:unknown):CotacaoReforcoOficial|undefined{
 if(!obj(v)||Object.keys(v).length!==6||v.versao!==VERSAO_REFORCO_OFICIAL||!int(v.revisaoCarteira)||!int(v.moedas)||!int(v.diamantes)||typeof v.liberada!=="boolean"||!Array.isArray(v.itens)||v.itens.length>1000)return;
 const itens:OfertaReforcoOficial[]=[],vistos=new Set<string>();
 for(const o of v.itens){
  if(!obj(o)||Object.keys(o).length!==6||!idDescarteValido(o.item)||vistos.has(o.item)||typeof o.ficha!=="string"||!fichaEquipamento(o.ficha)||!int(o.nivel,0,5)||typeof o.disponivel!=="boolean")return;
  const m=precoReforcoOficial(o.ficha,o.nivel,"MOEDAS")??null,d=precoReforcoOficial(o.ficha,o.nivel,"DIAMANTES")??null;
  if(o.moedas!==m||o.diamantes!==d||o.disponivel&&(!v.liberada||o.nivel>=5))return;
  vistos.add(o.item);itens.push({item:o.item,ficha:o.ficha,nivel:o.nivel,moedas:m,diamantes:d,disponivel:o.disponivel});
 }
 return {versao:v.versao,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,liberada:v.liberada,itens};
}
export function validarReciboReforcoOficial(v:unknown,id:string,p?:PedidoReforcoOficial):ReciboReforcoOficial|undefined{
 if(!obj(v)||Object.keys(v).length!==14||!uuidLojaOficial(id)||v.operacao!==id||v.versao!==VERSAO_REFORCO_OFICIAL||!idDescarteValido(v.item)||!moeda(v.moeda)||!int(v.nivelBase,0,4)||!int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||typeof v.abandonada!=="boolean"||typeof v.idempotente!=="boolean")return;
 if(p&&(!validarPedidoReforcoOficial(p)||p.idOperacao!==id||p.item!==v.item||p.moeda!==v.moeda||p.nivelBase!==v.nivelBase||p.revisaoBase!==v.revisaoBase))return;
 const b={operacao:id,versao:v.versao,item:v.item,moeda:v.moeda,nivelBase:v.nivelBase,revisaoBase:v.revisaoBase,idempotente:v.idempotente};
 if(v.abandonada){if(["ficha","nivel","preco","revisaoCarteira","moedas","diamantes"].some(k=>v[k]!==null))return;
  return {...b,abandonada:true,ficha:null,nivel:null,preco:null,revisaoCarteira:null,moedas:null,diamantes:null};
 }
 if(typeof v.ficha!=="string"||v.nivel!==v.nivelBase+1||v.revisaoCarteira!==v.revisaoBase+1||!int(v.preco,1)||v.preco!==precoReforcoOficial(v.ficha,v.nivelBase,v.moeda)||!int(v.moedas)||!int(v.diamantes))return;
 return {...b,abandonada:false,ficha:v.ficha,nivel:v.nivel,preco:v.preco,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes};
}
