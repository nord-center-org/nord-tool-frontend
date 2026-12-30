import {MERCADORES_OFICIAIS_WILDDRAW,PRECOS_LOJA_OFICIAL_WILDDRAW,produtoLojaBaseOficial,produtoMercadorOficial,uuidLojaOficial} from "./wilddrawLojaOficialContrato.ts";
import {fichaEquipamento} from "../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
export const VERSAO_DESCARTE_WILDDRAW="descarte-v1" as const;
export type AcaoDescarteWilddraw={acao:"VENDER"|"DESMONTAR";item:string};
export type PedidoDescarteWilddraw=AcaoDescarteWilddraw&{idOperacao:string;versao:typeof VERSAO_DESCARTE_WILDDRAW;revisaoBase:number};
export type OfertaDescarteWilddraw={item:string;ficha:string;local:"BOLSA"|"DEPOSITO"|"PENDENTE";favorito:boolean;protegida:boolean;credito:number;material:string|null;quantidade:number};
export type CotacaoDescarteWilddraw={versao:typeof VERSAO_DESCARTE_WILDDRAW;revisaoCarteira:number;moedas:number;diamantes:number;liberada:boolean;itens:OfertaDescarteWilddraw[];materiais:Record<string,number>};
type ReciboBase=AcaoDescarteWilddraw&{operacao:string;versao:typeof VERSAO_DESCARTE_WILDDRAW;revisaoBase:number;idempotente:boolean};
export type ReciboDescarteWilddraw=ReciboBase&({abandonada:true;ficha:null;revisaoCarteira:null;moedas:null;diamantes:null;credito:null;material:null;quantidade:null}|{abandonada:false;ficha:string;revisaoCarteira:number;moedas:number;diamantes:number;credito:number;material:string|null;quantidade:number|null});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export const idDescarteValido=(v:unknown):v is string=>typeof v==="string"&&/^[a-z0-9:-]{1,160}$/.test(v);
const acaoValida=(v:unknown):v is AcaoDescarteWilddraw["acao"]=>v==="VENDER"||v==="DESMONTAR";
const elegivel=(f:string)=>produtoLojaBaseOficial(f)||produtoMercadorOficial(f);
export const creditoDescarte=(f:string)=>produtoLojaBaseOficial(f)?Math.floor(PRECOS_LOJA_OFICIAL_WILDDRAW[f]*.4):produtoMercadorOficial(f)?74:0;
export const materialDescarte=(f:string)=>produtoMercadorOficial(f)?"fragmento:"+MERCADORES_OFICIAIS_WILDDRAW[f]:produtoLojaBaseOficial(f)?"sucata-comum":null;
const materiaisValidos=new Set(["madeira-freixo","fio-linho","sucata-comum",...Object.values(MERCADORES_OFICIAIS_WILDDRAW).map(b=>"fragmento:"+b)]);
export function validarPedidoDescarteWilddraw(v:unknown):v is PedidoDescarteWilddraw{
 return obj(v)&&Object.keys(v).length===5&&uuidLojaOficial(v.idOperacao)&&v.versao===VERSAO_DESCARTE_WILDDRAW&&acaoValida(v.acao)&&idDescarteValido(v.item)&&int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1);
}
export function validarCotacaoDescarteWilddraw(v:unknown):CotacaoDescarteWilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==7||v.versao!==VERSAO_DESCARTE_WILDDRAW||!int(v.revisaoCarteira)||!int(v.moedas)||!int(v.diamantes)||typeof v.liberada!=="boolean"||!Array.isArray(v.itens)||!obj(v.materiais)||Object.keys(v.materiais).length>materiaisValidos.size)return;
 const materiais:Record<string,number>={};for(const [k,n] of Object.entries(v.materiais)){if(!materiaisValidos.has(k)||!int(n,0,99))return;materiais[k]=n;}
 const vistos=new Set<string>(),itens:OfertaDescarteWilddraw[]=[];
 for(const o of v.itens){
  if(!obj(o)||Object.keys(o).length!==8||!idDescarteValido(o.item)||vistos.has(o.item)||typeof o.ficha!=="string"||!fichaEquipamento(o.ficha)||!(o.local==="BOLSA"||o.local==="DEPOSITO"||o.local==="PENDENTE")||typeof o.favorito!=="boolean"||typeof o.protegida!=="boolean")return;
  if(o.protegida){if(o.credito!==0||o.material!==null||o.quantidade!==0)return;}
  else if(o.favorito||o.local==="PENDENTE"||!elegivel(o.ficha)||!(o.item.startsWith("compra:")||o.item.startsWith("forja:")||o.item.startsWith("loot:")||/^troca:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}:[ab]$/.test(o.item))||o.credito!==creditoDescarte(o.ficha)||o.material!==materialDescarte(o.ficha)||typeof o.material!=="string"||o.quantidade!==(materiais[o.material]??0))return;
  vistos.add(o.item);itens.push({item:o.item,ficha:o.ficha,local:o.local,favorito:o.favorito,protegida:o.protegida,credito:o.protegida?0:creditoDescarte(o.ficha),material:o.protegida?null:materialDescarte(o.ficha),quantidade:o.protegida?0:materiais[materialDescarte(o.ficha)!]??0});
 }
 return {versao:v.versao,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,liberada:v.liberada,itens,materiais};
}
export function validarReciboDescarteWilddraw(v:unknown,id:string,p?:PedidoDescarteWilddraw):ReciboDescarteWilddraw|undefined{
 if(!obj(v)||Object.keys(v).length!==14||!uuidLojaOficial(id)||v.operacao!==id||v.versao!==VERSAO_DESCARTE_WILDDRAW||!acaoValida(v.acao)||!idDescarteValido(v.item)||!int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||typeof v.abandonada!=="boolean"||typeof v.idempotente!=="boolean")return;
 if(p&&(!validarPedidoDescarteWilddraw(p)||p.idOperacao!==id||p.acao!==v.acao||p.item!==v.item||p.revisaoBase!==v.revisaoBase))return;
 const b={operacao:id,versao:v.versao,acao:v.acao,item:v.item,revisaoBase:v.revisaoBase,idempotente:v.idempotente};
 if(v.abandonada){if(["ficha","revisaoCarteira","moedas","diamantes","credito","material","quantidade"].some(k=>v[k]!==null))return;return {...b,abandonada:true,ficha:null,revisaoCarteira:null,moedas:null,diamantes:null,credito:null,material:null,quantidade:null};}
 if(typeof v.ficha!=="string"||!elegivel(v.ficha)||v.revisaoCarteira!==v.revisaoBase+1||!int(v.moedas)||!int(v.diamantes))return;
 if(v.acao==="VENDER"){if(v.credito!==creditoDescarte(v.ficha)||v.material!==null||v.quantidade!==null)return;return {...b,abandonada:false,ficha:v.ficha,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,credito:creditoDescarte(v.ficha),material:null,quantidade:null};}
 if(v.credito!==0||v.material!==materialDescarte(v.ficha)||!int(v.quantidade,1,99))return;
 return {...b,abandonada:false,ficha:v.ficha,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,credito:0,material:materialDescarte(v.ficha),quantidade:v.quantidade};
}
export function validarFavoritoDescarteWilddraw(v:unknown,item:string,favorito:boolean){return obj(v)&&Object.keys(v).length===2&&v.item===item&&v.favorito===favorito?{item,favorito}:undefined;}
