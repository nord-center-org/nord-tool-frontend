import {CUSTO_ENCANTO_CRISTALINO_WILDDRAW} from "./catalogoCristalinoWilddraw.ts";
import {gemaDoSaqueWilddraw,gemaWilddraw,encantoWilddraw,custoEncantoWilddraw,encaixesLiberadosWilddraw,gemasVaziasWilddraw,MAX_GEMA_WILDDRAW,type GemaIdWilddraw,type EncantoIdWilddraw,type EstoqueGemasWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {idLootWilddraw,itemDeLootWilddraw,validarFonteAprimoramentoWilddraw,type AtributosEquipamento,type OrigemLootWilddraw,type ItemInventario,type FichaEquipamento} from "./dadosInventarioWilddraw.ts";
export const EVENTO_APRIMORAMENTOS_WILDDRAW="nord:wilddraw:aprimoramentos:alterados";
export const chaveAprimoramentosWilddraw=(conta:number)=>"nord:wilddraw:aprimoramentos:v1:"+conta;
export const MAX_OPERACOES_APRIMORAMENTO=6000;
export type ReciboGemaWilddraw={id:string;conta:number;tipo:"saque";origem:OrigemLootWilddraw;gemaId:GemaIdWilddraw;quantidade:0|1};
export type ReciboEncantoWilddraw={id:string;conta:number;tipo:"encantar";item:ItemInventario;encantoId:EncantoIdWilddraw;nivel:number;moedas:number;diamantes?:number};
export type ReciboEncaixeWilddraw={id:string;conta:number;tipo:"encaixar";item:ItemInventario;gemaId:GemaIdWilddraw;indice:number;nivel:number};
export type ReciboAprimoramentoWilddraw=ReciboGemaWilddraw|ReciboEncantoWilddraw|ReciboEncaixeWilddraw;
export type EstadoPecaAprimoradaWilddraw={encanto?:EncantoIdWilddraw;gemas:Partial<Record<number,GemaIdWilddraw>>};
export type LedgerAprimoramentosWilddraw={v:1;operacoes:ReciboAprimoramentoWilddraw[]};
export type LeituraAprimoramentosWilddraw={ok:true;ledger:LedgerAprimoramentosWilddraw;gemas:EstoqueGemasWilddraw;pecas:Map<string,EstadoPecaAprimoradaWilddraw>;despesa:number;despesaDiamantes:number}|{ok:false;motivo:string};
export const idGemaSaqueWilddraw=(o:OrigemLootWilddraw)=>"gema:"+idLootWilddraw(o);
export const idOperacaoAprimoramentoValido=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{32}$/.test(id);
const negar=():LeituraAprimoramentosWilddraw=>({ok:false,motivo:"Histórico de encantos e gemas inválido. Aprimoramentos bloqueados."});
/** Ledger append-only. Reforços históricos autorizam a quantidade de encaixes;
 * as peças desmontadas continuam com recibo/gasto registrado, jamais reembolsado. */
export function lerLedgerAprimoramentosWilddraw(conta:number,storage:Pick<Storage,"getItem">,niveis:ReadonlyMap<string,number>,raw?:string):LeituraAprimoramentosWilddraw{
 if(!Number.isSafeInteger(conta)||conta<=0)return negar();
 let x:unknown;try{const s=raw??storage.getItem(chaveAprimoramentosWilddraw(conta));x=s===null?{v:1,operacoes:[]}:JSON.parse(s);}catch{return negar();}
 if(!x||typeof x!=="object")return negar();const l=x as LedgerAprimoramentosWilddraw;
 if(l.v!==1||!Array.isArray(l.operacoes)||l.operacoes.length>MAX_OPERACOES_APRIMORAMENTO)return negar();
 const ids=new Set<string>(),gemas=gemasVaziasWilddraw(),pecas=new Map<string,EstadoPecaAprimoradaWilddraw>(),operacoes:ReciboAprimoramentoWilddraw[]=[];
 const fontes=new Map<string,{chave:string;ficha:FichaEquipamento}>();let despesa=0,despesaDiamantes=0;
 for(const r of l.operacoes){
  if(!r||typeof r!=="object"||r.conta!==conta||typeof r.id!=="string"||ids.has(r.id))return negar();
  if(r.tipo==="saque"){
   if(Object.keys(r).length!==6||!itemDeLootWilddraw(r.origem)||r.id!==idGemaSaqueWilddraw(r.origem)||!gemaWilddraw(r.gemaId)||gemaDoSaqueWilddraw(r.origem)!==r.gemaId||r.quantidade!==(gemas[r.gemaId]<MAX_GEMA_WILDDRAW?1:0))return negar();
   gemas[r.gemaId]+=r.quantidade;
  }else if(r.tipo==="encantar"||r.tipo==="encaixar"){
   if(Object.keys(r).length!==(r.tipo==="encantar"&&r.diamantes!==undefined?8:7)||!idOperacaoAprimoramentoValido(r.id)||!r.item||!Number.isInteger(r.nivel)||r.nivel<1||r.nivel>5||r.nivel>(niveis.get(r.item.id)??0))return negar();
   if(typeof r.item.id!=="string"||typeof r.item.ficha!=="string"||typeof r.item.favorito!=="boolean"||r.item.local!=="bolsa")return negar();
   const chave=JSON.stringify([r.item.ficha,r.item.origem,r.item.compra,r.item.recompensa,r.item.forja]),cache=fontes.get(r.item.id);
   if(cache&&cache.chave!==chave)return negar();
   const ficha=cache?.ficha??validarFonteAprimoramentoWilddraw(conta,storage,r.item);if(!ficha)return negar();
   fontes.set(r.item.id,{chave,ficha});
   const atual=pecas.get(r.item.id)??{gemas:{}};
   if(r.tipo==="encantar"){
    const enc=encantoWilddraw(r.encantoId);
    if(!enc||!enc.tipos.includes(ficha.tipo)||atual.encanto===r.encantoId||(r.diamantes===undefined?r.moedas!==custoEncantoWilddraw(ficha):r.moedas!==0||r.diamantes!==CUSTO_ENCANTO_CRISTALINO_WILDDRAW))return negar();
    despesa+=r.moedas;despesaDiamantes+=r.diamantes??0;if(!Number.isSafeInteger(despesa))return negar();atual.encanto=r.encantoId;
   }else{
    if(!gemaWilddraw(r.gemaId)||!Number.isInteger(r.indice)||r.indice<0||r.indice>=encaixesLiberadosWilddraw(ficha,r.nivel)||atual.gemas[r.indice]===r.gemaId||gemas[r.gemaId]<1)return negar();
    gemas[r.gemaId]--;atual.gemas[r.indice]=r.gemaId;
   }
   pecas.set(r.item.id,atual);
  }else return negar();
  ids.add(r.id);operacoes.push(r);
 }
 return {ok:true,ledger:{v:1,operacoes},gemas,pecas,despesa,despesaDiamantes};
}
export function bonusDaPecaAprimoradaWilddraw(peca:EstadoPecaAprimoradaWilddraw|undefined):AtributosEquipamento{
 const bonus:AtributosEquipamento={};if(!peca)return bonus;
 const somar=(a:AtributosEquipamento|undefined)=>{for(const [k,n] of Object.entries(a??{}) as [keyof AtributosEquipamento,number][])bonus[k]=(bonus[k]??0)+n;};
 somar(encantoWilddraw(peca.encanto)?.atributos);for(const id of Object.values(peca.gemas))somar(gemaWilddraw(id)?.atributos);
 return bonus;
}
