import {cotacaoHistoricaValidaWilddraw,mesmaCotacaoWilddraw,type CotacaoWilddraw} from "./cotacoesWilddraw.ts";
import {produtoCristalinoWilddraw} from "./catalogoCristalinoWilddraw.ts";
import {edicaoBazarCristalinoWilddraw,ofertaLojaWilddraw,ofertaAtivaLojaWilddraw,ofertaEventoLojaWilddraw,chaveEstoqueLojaWilddraw,periodoLojaValido,MATERIAIS_ARCO_WILDDRAW,type MaterialLojaWilddraw} from "./catalogoLojaWilddraw.ts";
export const EVENTO_LOJA_WILDDRAW="nord:wilddraw:loja:alterada";
export const chaveLojaWilddraw=(conta:number)=>"nord:wilddraw:loja:v1:"+conta;
export const MAX_OPERACOES_LOJA_WILDDRAW=2400;
export const idOperacaoLojaValido=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{32}$/.test(id);
export type ReciboLojaWilddraw={id:string;tipo:"compra"|"forja";produto:string;dia:string;moedas:number;diamantes?:number;conta?:number;evento?:string;cotacao?:CotacaoWilddraw};
export type LedgerLojaWilddraw={v:1;operacoes:ReciboLojaWilddraw[]};
export type ConsultaLedgerLoja=Pick<Storage,"getItem">;
export type LeituraLojaWilddraw={ok:true;ledger:LedgerLojaWilddraw;despesa:number;despesaDiamantes:number;materiais:Record<MaterialLojaWilddraw,number>;equipamentos:ReciboLojaWilddraw[];vendidos:Map<string,number>}|{ok:false;motivo:string};
export const idItemLojaWilddraw=(r:ReciboLojaWilddraw)=>"loja:"+r.id;
export function reciboLojaValido(r:unknown):r is ReciboLojaWilddraw{
  if(!r||typeof r!=="object")return false;
  const v=r as ReciboLojaWilddraw;
  if(!idOperacaoLojaValido(v.id)||!periodoLojaValido(v.dia)||typeof v.produto!=="string")return false;
  const cristal=produtoCristalinoWilddraw(v.produto);
  if(v.cotacao!==undefined){if(v.tipo!=="compra"||!cotacaoHistoricaValidaWilddraw(v.cotacao,v.conta,v.produto,cristal?"diamantes":"moedas",v.dia,v.evento)||v.conta!==v.cotacao.conta||Object.keys(v).length!==(cristal?8:7)+(v.evento!==undefined?1:0))return false;}
  if(cristal)return Object.keys(v).length===(v.evento===undefined?7:8)+(v.cotacao?1:0)&&v.tipo==="compra"&&v.moedas===0&&v.diamantes===(v.cotacao?.final??cristal.preco)&&Number.isSafeInteger(v.conta)&&v.conta!>0&&(cristal.calendario?v.evento===edicaoBazarCristalinoWilddraw(v.dia)&&!!v.evento:v.evento===undefined);
  if(v.diamantes!==undefined||v.conta!==undefined&&!v.cotacao)return false;
  if(v.tipo==="forja")return v.produto==="arco-freixo"&&v.moedas===0&&v.evento===undefined;
  if(v.evento!==undefined&&(typeof v.evento!=="string"||!ofertaEventoLojaWilddraw(v.dia,v.evento,v.produto)))return false;
  const o=ofertaLojaWilddraw(v.produto);
  return v.tipo==="compra"&&!!o&&v.moedas===(v.cotacao?.final??o.preco)&&ofertaAtivaLojaWilddraw(o,v.dia);
}
export function saidaEquipamentoLojaWilddraw(r:ReciboLojaWilddraw):string|undefined{
  return reciboLojaValido(r)&&(r.tipo==="forja"||ofertaLojaWilddraw(r.produto)?.tipo==="equipamento")?r.produto:undefined;
}
const negar=():LeituraLojaWilddraw=>({ok:false,motivo:"Histórico da loja inválido. Transações bloqueadas para proteger inventário e moedas."});
export function interpretarLedgerLojaWilddraw(raw:string|null,conta?:number):LeituraLojaWilddraw{
  let o:unknown;try{o=raw===null?{v:1,operacoes:[]}:JSON.parse(raw);}catch{return negar();}
  if(!o||typeof o!=="object")return negar();
  const r=o as LedgerLojaWilddraw;
  if(r.v!==1||!Array.isArray(r.operacoes)||r.operacoes.length>MAX_OPERACOES_LOJA_WILDDRAW)return negar();
  const materiais={"madeira-freixo":0,"fio-linho":0},ids=new Set<string>(),vendidos=new Map<string,number>(),equipamentos:ReciboLojaWilddraw[]=[],operacoes:ReciboLojaWilddraw[]=[];
  let despesa=0,despesaDiamantes=0;const cosmeticos=new Set<string>();
  for(const recibo of r.operacoes){
    if(!reciboLojaValido(recibo)||ids.has(recibo.id)||(recibo.conta!==undefined&&conta!==undefined&&recibo.conta!==conta))return negar();
    const reg={id:recibo.id,tipo:recibo.tipo,produto:recibo.produto,dia:recibo.dia,moedas:recibo.moedas,...(recibo.diamantes!==undefined?{diamantes:recibo.diamantes}:{}),...(recibo.conta!==undefined?{conta:recibo.conta}:{}),...(recibo.cotacao?{cotacao:{...recibo.cotacao}}:{}),...(recibo.evento?{evento:recibo.evento}:{})};ids.add(reg.id);operacoes.push(reg);
    if(reg.tipo==="forja"){
      for(const [m,q] of Object.entries(MATERIAIS_ARCO_WILDDRAW) as [MaterialLojaWilddraw,number][]){if(materiais[m]<q)return negar();materiais[m]-=q;}
    }else{
      const o=ofertaLojaWilddraw(reg.produto)!,chave=chaveEstoqueLojaWilddraw(reg.dia,reg.produto,reg.evento),qt=(vendidos.get(chave)??0)+1;
      if(o.tipo==="cosmetico"){if(cosmeticos.has(reg.produto))return negar();cosmeticos.add(reg.produto);}
      if(qt>(reg.evento&&!produtoCristalinoWilddraw(reg.produto)?ofertaEventoLojaWilddraw(reg.dia,reg.evento,reg.produto)!.estoque:o.estoque))return negar();vendidos.set(chave,qt);
      if(o.tipo==="material"){const m=o.id as MaterialLojaWilddraw;if(++materiais[m]>99)return negar();}
    }
    despesa+=reg.moedas;despesaDiamantes+=reg.diamantes??0;if(!Number.isSafeInteger(despesa))return negar();
    if(saidaEquipamentoLojaWilddraw(reg))equipamentos.push(reg);
  }
  return {ok:true,ledger:{v:1,operacoes},despesa,despesaDiamantes,materiais,equipamentos,vendidos};
}
export function lerLedgerLojaWilddraw(conta:number,storage:ConsultaLedgerLoja):LeituraLojaWilddraw{
  try{return interpretarLedgerLojaWilddraw(storage.getItem(chaveLojaWilddraw(conta)),conta);}catch{return negar();}
}
export function mesmoReciboLojaWilddraw(a:ReciboLojaWilddraw,b:ReciboLojaWilddraw){return a.id===b.id&&a.tipo===b.tipo&&a.produto===b.produto&&a.dia===b.dia&&a.moedas===b.moedas&&a.evento===b.evento&&a.diamantes===b.diamantes&&a.conta===b.conta&&(a.cotacao===undefined?b.cotacao===undefined:mesmaCotacaoWilddraw(a.cotacao,b.cotacao));}
