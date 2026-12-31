import {uuidLojaOficial} from "./wilddrawLojaOficialContrato.ts";
export const VERSAO_OFICINA_WILDDRAW="oficina-base-v1" as const;
export const MATERIAIS_OFICINA_WILDDRAW=["madeira-freixo","fio-linho"] as const;
export type MaterialOficinaWilddraw=typeof MATERIAIS_OFICINA_WILDDRAW[number];
export type AcaoOficinaWilddraw={acao:"COMPRAR";produto:MaterialOficinaWilddraw}|{acao:"FORJAR";produto:"arco-freixo"};
export type PedidoOficinaWilddraw=AcaoOficinaWilddraw&{idOperacao:string;versao:typeof VERSAO_OFICINA_WILDDRAW;dia:string;revisaoBase:number};
export type OfertaOficinaWilddraw={produto:MaterialOficinaWilddraw;preco:30;restante:number;quantidade:number};
export type CotacaoOficinaWilddraw={versao:typeof VERSAO_OFICINA_WILDDRAW;dia:string;revisaoCarteira:number;moedas:number;diamantes:number;liberada:boolean;espaco:boolean;materiais:OfertaOficinaWilddraw[];podeForjar:boolean};
type ReciboBase=AcaoOficinaWilddraw&{operacao:string;versao:typeof VERSAO_OFICINA_WILDDRAW;dia:string;revisaoBase:number;idempotente:boolean};
export type ReciboOficinaWilddraw=ReciboBase&({abandonada:true;revisaoCarteira:null;moedas:null;diamantes:null;madeira:null;linho:null;preco:null;restante:null;item:null;local:null}|{abandonada:false;revisaoCarteira:number;moedas:number;diamantes:number;madeira:number;linho:number;preco:0|30;restante:number|null;item:string|null;local:"BOLSA"|"DEPOSITO"|null});
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const int=(x:unknown,min=0,max=Number.MAX_SAFE_INTEGER):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=min&&x<=max;
const dia=(x:unknown):x is string=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+"T00:00:00Z"))&&new Date(x+"T00:00:00Z").toISOString().slice(0,10)===x;
function material(x:unknown):x is MaterialOficinaWilddraw{return x==="madeira-freixo"||x==="fio-linho";}
function acao(x:Record<string,unknown>):AcaoOficinaWilddraw|undefined{
 if(x.acao==="COMPRAR"&&material(x.produto))return {acao:x.acao,produto:x.produto};
 if(x.acao==="FORJAR"&&x.produto==="arco-freixo")return {acao:x.acao,produto:x.produto};
}
export function validarPedidoOficinaWilddraw(x:unknown):x is PedidoOficinaWilddraw{
 return obj(x)&&Object.keys(x).length===6&&!!acao(x)&&uuidLojaOficial(x.idOperacao)&&x.versao===VERSAO_OFICINA_WILDDRAW&&dia(x.dia)&&int(x.revisaoBase,0,Number.MAX_SAFE_INTEGER-1);
}
export function validarCotacaoOficinaWilddraw(x:unknown):CotacaoOficinaWilddraw|undefined{
 if(!obj(x)||Object.keys(x).length!==9||x.versao!==VERSAO_OFICINA_WILDDRAW||!dia(x.dia)||!int(x.revisaoCarteira)||!int(x.moedas)||!int(x.diamantes)||typeof x.liberada!=="boolean"||typeof x.espaco!=="boolean"||typeof x.podeForjar!=="boolean"||!Array.isArray(x.materiais)||x.materiais.length!==2)return;
 const m:OfertaOficinaWilddraw[]=[];
 for(const o of x.materiais){if(!obj(o)||Object.keys(o).length!==4||!material(o.produto)||o.preco!==30||!int(o.restante,0,8)||!int(o.quantidade,0,99)||m.some(p=>p.produto===o.produto))return;m.push({produto:o.produto,preco:30,restante:o.restante,quantidade:o.quantidade});}
 if(x.podeForjar!==(x.liberada&&x.espaco&&m.find(o=>o.produto==="madeira-freixo")!.quantidade>=2&&m.find(o=>o.produto==="fio-linho")!.quantidade>=1))return;
 return {versao:x.versao,dia:x.dia,revisaoCarteira:x.revisaoCarteira,moedas:x.moedas,diamantes:x.diamantes,liberada:x.liberada,espaco:x.espaco,materiais:m,podeForjar:x.podeForjar};
}
export function validarReciboOficinaWilddraw(x:unknown,id:string,p?:PedidoOficinaWilddraw):ReciboOficinaWilddraw|undefined{
 if(!obj(x)||Object.keys(x).length!==17||!uuidLojaOficial(id)||x.operacao!==id||x.versao!==VERSAO_OFICINA_WILDDRAW||!dia(x.dia)||!int(x.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||typeof x.idempotente!=="boolean"||typeof x.abandonada!=="boolean")return;
 const a=acao(x);if(!a)return;
 if(p&&(!validarPedidoOficinaWilddraw(p)||p.idOperacao!==id||p.dia!==x.dia||p.acao!==a.acao||p.produto!==a.produto||p.revisaoBase!==x.revisaoBase))return;
 const base={...a,operacao:id,versao:x.versao,dia:x.dia,revisaoBase:x.revisaoBase,idempotente:x.idempotente};
 if(x.abandonada){
  if(["revisaoCarteira","moedas","diamantes","madeira","linho","preco","restante","item","local"].some(k=>x[k]!==null))return;
  return {...base,abandonada:true,revisaoCarteira:null,moedas:null,diamantes:null,madeira:null,linho:null,preco:null,restante:null,item:null,local:null};
 }
 if(x.revisaoCarteira!==x.revisaoBase+1||!int(x.moedas)||!int(x.diamantes)||!int(x.madeira,0,99)||!int(x.linho,0,99))return;
 if(a.acao==="COMPRAR"){
  if(x.preco!==30||!int(x.restante,0,7)||x.item!==null||x.local!==null||(a.produto==="madeira-freixo"?x.madeira:x.linho)<1)return;
  return {...base,abandonada:false,revisaoCarteira:x.revisaoCarteira,moedas:x.moedas,diamantes:x.diamantes,madeira:x.madeira,linho:x.linho,preco:30,restante:x.restante,item:null,local:null};
 }
 if(x.preco!==0||x.restante!==null||x.item!=="forja:"+id||!(x.local==="BOLSA"||x.local==="DEPOSITO")||x.madeira>97||x.linho>98)return;
 return {...base,abandonada:false,revisaoCarteira:x.revisaoCarteira,moedas:x.moedas,diamantes:x.diamantes,madeira:x.madeira,linho:x.linho,preco:0,restante:null,item:x.item,local:x.local};
}
