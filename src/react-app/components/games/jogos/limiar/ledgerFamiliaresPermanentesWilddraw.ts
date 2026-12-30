import type {ReciboFamiliarPermanenteWilddraw} from "./tiposRecibosInventarioWilddraw.ts";
export type {ReciboFamiliarPermanenteWilddraw} from "./tiposRecibosInventarioWilddraw.ts";
import {cotacaoHistoricaValidaWilddraw,mesmaCotacaoWilddraw,type CotacaoWilddraw} from "./cotacoesWilddraw.ts";
import {ofertaFamiliarPermanenteWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {lerRecompensasWilddraw,reciboCapituloValido,mesmoReciboCapituloWilddraw,type ReciboCapituloWilddraw} from "./recompensasCapituloWilddraw.ts";
export const EVENTO_FAMILIARES_PERMANENTES_WILDDRAW="nord:wilddraw:familiares:alterados";
export const chaveFamiliaresPermanentesWilddraw=(conta:number)=>"nord:wilddraw:familiares:v1:"+conta;
export type LedgerFamiliaresPermanentesWilddraw={v:1;operacoes:ReciboFamiliarPermanenteWilddraw[]};
export type LeituraFamiliaresPermanentesWilddraw={ok:true;ledger:LedgerFamiliaresPermanentesWilddraw;despesa:number;adquiridos:Map<string,ReciboFamiliarPermanenteWilddraw>}|{ok:false;motivo:string};
export const idOperacaoFamiliarValida=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{32}$/.test(id);
export const idItemFamiliarWilddraw=(r:Pick<ReciboFamiliarPermanenteWilddraw,"produtoId">)=>"companheiro:"+r.produtoId;
export function reciboFamiliarValido(r:unknown):r is ReciboFamiliarPermanenteWilddraw{
 if(!r||typeof r!=="object"||Object.keys(r).length!==((r as ReciboFamiliarPermanenteWilddraw).cotacao===undefined?5:6))return false;
 const x=r as ReciboFamiliarPermanenteWilddraw,oferta=typeof x.produtoId==="string"?ofertaFamiliarPermanenteWilddraw(x.produtoId):undefined;
 return idOperacaoFamiliarValida(x.id)&&Number.isSafeInteger(x.conta)&&x.conta>0&&!!oferta&&(x.cotacao===undefined?x.moedas===oferta.custo:cotacaoHistoricaValidaWilddraw(x.cotacao,x.conta,x.produtoId,"moedas",x.cotacao.dia)&&x.moedas===x.cotacao.final)&&reciboCapituloValido(x.prova)&&x.prova.conta===x.conta&&x.prova.bioma===oferta.familiar.bioma;
}
export function mesmoReciboFamiliarWilddraw(a:ReciboFamiliarPermanenteWilddraw,b:ReciboFamiliarPermanenteWilddraw){
 return a.id===b.id&&a.conta===b.conta&&a.produtoId===b.produtoId&&a.moedas===b.moedas&&mesmoReciboCapituloWilddraw(a.prova,b.prova)&&(a.cotacao===undefined?b.cotacao===undefined:mesmaCotacaoWilddraw(a.cotacao,b.cotacao));
}
const negar=():LeituraFamiliaresPermanentesWilddraw=>({ok:false,motivo:"Histórico de familiares inválido. Nenhuma moeda será debitada."});
export function lerLedgerFamiliaresPermanentesWilddraw(conta:number,s:Pick<Storage,"getItem">,raw?:string):LeituraFamiliaresPermanentesWilddraw{
 if(!Number.isSafeInteger(conta)||conta<=0)return negar();
 let x:unknown;try{const texto=raw??s.getItem(chaveFamiliaresPermanentesWilddraw(conta));x=texto===null?{v:1,operacoes:[]}:JSON.parse(texto);}catch{return negar();}
 if(!x||typeof x!=="object")return negar();const l=x as LedgerFamiliaresPermanentesWilddraw;
 if(l.v!==1||!Array.isArray(l.operacoes)||l.operacoes.length>12)return negar();
 const recibos=l.operacoes.length?lerRecompensasWilddraw(conta,s):[],ids=new Set<string>(),adquiridos=new Map<string,ReciboFamiliarPermanenteWilddraw>(),operacoes:ReciboFamiliarPermanenteWilddraw[]=[];
 if(!recibos)return negar();let despesa=0;
 for(const r of l.operacoes){
  if(!reciboFamiliarValido(r)||r.conta!==conta||ids.has(r.id)||adquiridos.has(r.produtoId)||!recibos.some(p=>mesmoReciboCapituloWilddraw(p,r.prova)))return negar();
  const oferta=ofertaFamiliarPermanenteWilddraw(r.produtoId)!;
  if(r.produtoId!==oferta.familiar.id&&!adquiridos.has(oferta.familiar.id))return negar();
  despesa+=r.moedas;ids.add(r.id);adquiridos.set(r.produtoId,r);operacoes.push(r);
 }
 return {ok:true,ledger:{v:1,operacoes},despesa,adquiridos};
}
