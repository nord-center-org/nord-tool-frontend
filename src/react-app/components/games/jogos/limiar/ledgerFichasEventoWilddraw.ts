import {gerarPedidoTreinoEventoWilddraw} from "./eventosWilddraw.ts";
import {periodoLojaValido} from "./catalogoLojaWilddraw.ts";
import {nomeMaterialForjaWilddraw,materialDoBiomaWilddraw} from "./catalogoForjaRegionalWilddraw.ts";
export const EVENTO_FICHAS_EVENTO_WILDDRAW="nord:wilddraw:fichas-evento:alteradas";
export const chaveFichasEventoWilddraw=(conta:number)=>"nord:wilddraw:fichas-evento:v1:"+conta;
export const MAX_FICHAS_EDICAO=99,MAX_OPERACOES_FICHAS_EVENTO=5000;
export const FASES_MIN_FICHA=2,ABATES_MIN_FICHA=12,TICKS_MIN_FICHA=1200;
export const COSMETICOS_FICHAS_EVENTO_WILDDRAW=[
 {id:"cosmetico-insignia-mensal",nome:"Insígnia da Vigília",descricao:"Estrela azul presa a um broche de prata. Só aparência.",tipo:"mensal"},
 {id:"cosmetico-lacre-sazonal",nome:"Lacre do Festival",descricao:"Talismã da lanterna dourada. Só aparência.",tipo:"sazonal"},
] as const;
export type CosmeticoFichaEventoId=typeof COSMETICOS_FICHAS_EVENTO_WILDDRAW[number]["id"];
export const cosmeticoFichaEventoValido=(id:unknown):id is CosmeticoFichaEventoId=>COSMETICOS_FICHAS_EVENTO_WILDDRAW.some(c=>c.id===id);
export type ReciboParticipacaoFichaEventoWilddraw={id:string;conta:number;tipo:"participacao";edicao:string;dia:string;modo:"surto"|"selo";bioma:string;fases:number;abates:number;passo:number;vitoria:boolean;quantidade:1};
export type ReciboTrocaFichaEventoWilddraw={id:string;conta:number;tipo:"troca";edicao:string;produtoId:string;dia:string;custo:number};
export type ReciboFichaEventoWilddraw=ReciboParticipacaoFichaEventoWilddraw|ReciboTrocaFichaEventoWilddraw;
export type LedgerFichasEventoWilddraw={v:1;operacoes:ReciboFichaEventoWilddraw[]};
export const operacaoFichaEventoValida=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{32}$/.test(id);
export function edicaoFichaEventoWilddraw(edicao:string,dia:string){
 if(!periodoLojaValido(dia))return;
 const p=gerarPedidoTreinoEventoWilddraw(edicao,new Date(dia+"T15:00:00Z"));
 if(!p?.evento?.edicao||!p.bioma||!p.evento.limite||!(p.modo==="surto"||p.modo==="selo"))return;
 return {edicao,nome:p.evento.nome,tipo:edicao.startsWith("mensal-")?"mensal" as const:"sazonal" as const,bioma:p.bioma,modo:p.modo,limite:p.evento.limite,fichaId:edicao.startsWith("mensal-")?"ficha-mensal" as const:"ficha-sazonal" as const};
}
export function ofertasFichasEdicaoWilddraw(edicao:string,dia:string){
 const e=edicaoFichaEventoWilddraw(edicao,dia);if(!e)return [];
 const c=COSMETICOS_FICHAS_EVENTO_WILDDRAW.find(c=>c.tipo===e.tipo)!;
 const regional=materialDoBiomaWilddraw(e.bioma);
 return [
 {produtoId:c.id,nome:c.nome,descricao:c.descricao,tipo:"cosmetico" as const,custo:2,estoque:1},
 {produtoId:regional,nome:nomeMaterialForjaWilddraw(regional),descricao:"Material regional real da oficina.",tipo:"material" as const,custo:1,estoque:2},
 {produtoId:"sucata-comum",nome:nomeMaterialForjaWilddraw("sucata-comum"),descricao:"Ferragens reais da oficina.",tipo:"material" as const,custo:1,estoque:2},
 ];
}
export function reciboParticipacaoFichaValido(x:unknown):x is ReciboParticipacaoFichaEventoWilddraw{
 if(!x||typeof x!=="object"||Object.keys(x).length!==12)return false;const r=x as ReciboParticipacaoFichaEventoWilddraw;
 const e=edicaoFichaEventoWilddraw(r.edicao,r.dia);
 if(!e||r.tipo!=="participacao"||!operacaoFichaEventoValida(r.id)||!Number.isSafeInteger(r.conta)||r.conta<=0||r.modo!==e.modo||r.bioma!==e.bioma||r.quantidade!==1||typeof r.vitoria!=="boolean"||!Number.isSafeInteger(r.fases)||r.fases<0||r.fases>e.limite||!Number.isSafeInteger(r.abates)||r.abates<0||!Number.isSafeInteger(r.passo)||r.passo<TICKS_MIN_FICHA)return false;
 return r.vitoria?r.fases===e.limite:r.fases>=FASES_MIN_FICHA&&r.fases<e.limite&&r.abates>=ABATES_MIN_FICHA;
}
export function reciboTrocaFichaValido(x:unknown):x is ReciboTrocaFichaEventoWilddraw{
 if(!x||typeof x!=="object"||Object.keys(x).length!==7)return false;const r=x as ReciboTrocaFichaEventoWilddraw;
 const oferta=ofertasFichasEdicaoWilddraw(r.edicao,r.dia).find(o=>o.produtoId===r.produtoId);
 return !!oferta&&r.tipo==="troca"&&operacaoFichaEventoValida(r.id)&&Number.isSafeInteger(r.conta)&&r.conta>0&&r.custo===oferta.custo;
}
export const chaveDiaFicha=(edicao:string,dia:string)=>edicao+":"+dia;
export const chaveEstoqueFicha=(r:Pick<ReciboTrocaFichaEventoWilddraw,"edicao"|"dia"|"produtoId">)=>chaveDiaFicha(r.edicao,r.dia)+":"+r.produtoId;
type Leitura={ok:true;ledger:LedgerFichasEventoWilddraw;saldos:Map<string,number>;ganhos:Map<string,number>;dias:Set<string>;cosmeticos:Set<string>}|{ok:false;motivo:string};
const negar=():Leitura=>({ok:false,motivo:"Histórico das fichas de evento inválido."});
/** Livro exclusivo de participação e resgates cosméticos. A oficina debita
 * do saldo restante no livro dela, sob a mesma trava de economia. */
export function lerLedgerFichasEventoWilddraw(conta:number,s:Pick<Storage,"getItem">,raw?:string):Leitura{
 if(!Number.isSafeInteger(conta)||conta<=0)return negar();
 let v:unknown;try{const texto=raw??s.getItem(chaveFichasEventoWilddraw(conta));v=texto===null?{v:1,operacoes:[]}:JSON.parse(texto);}catch{return negar();}
 if(!v||typeof v!=="object")return negar();const l=v as LedgerFichasEventoWilddraw;
 if(l.v!==1||!Array.isArray(l.operacoes)||l.operacoes.length>MAX_OPERACOES_FICHAS_EVENTO)return negar();
 const saldos=new Map<string,number>(),ganhos=new Map<string,number>(),dias=new Set<string>(),cosmeticos=new Set<string>(),ids=new Set<string>();
 for(const r of l.operacoes){
  if(!r||r.conta!==conta||ids.has(r.id))return negar();
  if(r.tipo==="participacao"){
   if(!reciboParticipacaoFichaValido(r)||dias.has(chaveDiaFicha(r.edicao,r.dia))||(ganhos.get(r.edicao)??0)>=MAX_FICHAS_EDICAO)return negar();
   dias.add(chaveDiaFicha(r.edicao,r.dia));ganhos.set(r.edicao,(ganhos.get(r.edicao)??0)+1);saldos.set(r.edicao,(saldos.get(r.edicao)??0)+1);
  }else if(r.tipo==="troca"){
   if(!reciboTrocaFichaValido(r)||!cosmeticoFichaEventoValido(r.produtoId)||cosmeticos.has(r.produtoId)||(saldos.get(r.edicao)??0)<r.custo)return negar();
   cosmeticos.add(r.produtoId);saldos.set(r.edicao,(saldos.get(r.edicao)??0)-r.custo);
  }else return negar();ids.add(r.id);
 }
 return {ok:true,ledger:l,saldos,ganhos,dias,cosmeticos};
}
