import type {ReciboFabricacaoRegionalWilddraw} from "./tiposRecibosInventarioWilddraw.ts";
export type {ReciboFabricacaoRegionalWilddraw} from "./tiposRecibosInventarioWilddraw.ts";
import {reciboTrocaFichaValido,cosmeticoFichaEventoValido,chaveEstoqueFicha,type ReciboTrocaFichaEventoWilddraw} from "./ledgerFichasEventoWilddraw.ts";
import {cotacaoHistoricaValidaWilddraw,type CotacaoWilddraw} from "./cotacoesWilddraw.ts";
import {periodoLojaValido} from "./catalogoLojaWilddraw.ts";
import {MATERIAIS_FORJA_REGIONAIS_WILDDRAW,MAX_MATERIAL_FORJA_REGIONAL,receitaForjaRegionalWilddraw,materialDeDesmontagemWilddraw,type MaterialForjaRegionalWilddraw} from "./catalogoForjaRegionalWilddraw.ts";
import type {FichaEquipamento} from "./tiposEquipamentoWilddraw.ts";
import type {ItemInventario} from "./tiposRecibosInventarioWilddraw.ts";
export const EVENTO_FORJA_REGIONAL_WILDDRAW="nord:wilddraw:forja-regional:alterada";
export const chaveForjaRegionalWilddraw=(conta:number)=>"nord:wilddraw:forja-regional:v1:"+conta;
export const MAX_OPERACOES_FORJA_REGIONAL=2400;
export type ReciboDesmontagemRegionalWilddraw={id:string;conta:number;tipo:"desmontar";item:ItemInventario};
export type ReciboCompraMaterialRegionalWilddraw={id:string;conta:number;tipo:"comprar-material";material:MaterialForjaRegionalWilddraw;dia:string;diamantes?:number;cotacao?:CotacaoWilddraw};
export type ReciboForjaRegionalWilddraw=ReciboFabricacaoRegionalWilddraw|ReciboDesmontagemRegionalWilddraw|ReciboCompraMaterialRegionalWilddraw|ReciboTrocaFichaEventoWilddraw;
export function ofertaMaterialRegionalWilddraw(material:unknown){
 if(typeof material!=="string"||!(MATERIAIS_FORJA_REGIONAIS_WILDDRAW as readonly string[]).includes(material))return undefined;
 return material==="sucata-comum"?{preco:24,precoDiamantes:1,estoque:6}:{preco:40,precoDiamantes:2,estoque:4};
}
export type MateriaisForjaRegionalWilddraw=Record<MaterialForjaRegionalWilddraw,number>;
export type LedgerForjaRegionalWilddraw={v:1;operacoes:ReciboForjaRegionalWilddraw[]};
export type LeituraForjaRegionalWilddraw={ok:true;ledger:LedgerForjaRegionalWilddraw;materiais:MateriaisForjaRegionalWilddraw;despesa:number;despesaDiamantes:number;compras:Map<string,number>;gastosFichas:Map<string,number>;estoqueFichas:Map<string,number>;fabricados:Map<string,ReciboFabricacaoRegionalWilddraw>;desmontados:Map<string,ReciboDesmontagemRegionalWilddraw>}|{ok:false;motivo:string};
type ValidarFonte=(item:ItemInventario,fabricados:ReadonlyMap<string,ReciboFabricacaoRegionalWilddraw>)=>FichaEquipamento|undefined;
export const operacaoForjaValida=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{32}$/.test(id);
export const idItemForjaRegionalWilddraw=(r:ReciboFabricacaoRegionalWilddraw)=>"forja-regional:"+r.id;
export const fichaDoReciboForjaWilddraw=(r:ReciboFabricacaoRegionalWilddraw)=>receitaForjaRegionalWilddraw(r.receitaId)?.produto;
export function reciboFabricacaoValido(r:unknown):r is ReciboFabricacaoRegionalWilddraw{
 if(!r||typeof r!=="object"||Object.keys(r).length!==4)return false;const x=r as ReciboFabricacaoRegionalWilddraw;
 return x.tipo==="fabricar"&&operacaoForjaValida(x.id)&&Number.isSafeInteger(x.conta)&&x.conta>0&&typeof x.receitaId==="string"&&!!receitaForjaRegionalWilddraw(x.receitaId);
}
export function mesmoReciboFabricacaoWilddraw(a:ReciboFabricacaoRegionalWilddraw,b:ReciboFabricacaoRegionalWilddraw){return a.id===b.id&&a.conta===b.conta&&a.tipo===b.tipo&&a.receitaId===b.receitaId;}
export const materiaisForjaVaziosWilddraw=()=>Object.fromEntries(MATERIAIS_FORJA_REGIONAIS_WILDDRAW.map(m=>[m,0])) as MateriaisForjaRegionalWilddraw;
const negar=():LeituraForjaRegionalWilddraw=>({ok:false,motivo:"Histórico da forja inválido. Desmontagem e fabricação bloqueadas."});
/** Reconstrói materiais e tombstones desde a origem, sem confiar em saldo de insumos
 * do cliente nem permitir consumo de item projetado depois de desmontado. */
export function interpretarForjaRegionalWilddraw(conta:number,raw:string|null,validarFonte:ValidarFonte,saldoFichas:ReadonlyMap<string,number>=new Map(),saldoAteDia?:(edicao:string,dia:string)=>number):LeituraForjaRegionalWilddraw{
 if(!Number.isSafeInteger(conta)||conta<=0)return negar();
 let o:unknown;try{o=raw===null?{v:1,operacoes:[]}:JSON.parse(raw);}catch{return negar();}
 if(!o||typeof o!=="object")return negar();
 const x=o as LedgerForjaRegionalWilddraw;
 if(x.v!==1||!Array.isArray(x.operacoes)||x.operacoes.length>MAX_OPERACOES_FORJA_REGIONAL)return negar();
 const operacoes:ReciboForjaRegionalWilddraw[]=[],ids=new Set<string>(),materiais=materiaisForjaVaziosWilddraw();
 let despesa=0,despesaDiamantes=0;const compras=new Map<string,number>(),gastosFichas=new Map<string,number>(),estoqueFichas=new Map<string,number>();
 const fabricados=new Map<string,ReciboFabricacaoRegionalWilddraw>(),desmontados=new Map<string,ReciboDesmontagemRegionalWilddraw>();
 for(const r of x.operacoes){
  if(!r||typeof r!=="object"||Object.keys(r).length!==(r.tipo==="comprar-material"?(r.diamantes===undefined?5:6)+(r.cotacao?1:0):r.tipo==="troca"?7:4)||!operacaoForjaValida(r.id)||r.conta!==conta||ids.has(r.id))return negar();
  if(r.tipo==="fabricar"){
   if(!reciboFabricacaoValido(r))return negar();const receita=receitaForjaRegionalWilddraw(r.receitaId)!;
   for(const [m,q] of Object.entries(receita.materiais) as [MaterialForjaRegionalWilddraw,number][]){if(materiais[m]<q)return negar();materiais[m]-=q;}
   const reg={...r};fabricados.set(idItemForjaRegionalWilddraw(reg),reg);operacoes.push(reg);
  }else if(r.tipo==="desmontar"){
   if(!r.item||typeof r.item!=="object"||typeof r.item.id!=="string"||r.item.id.startsWith("inicio:")||r.item.favorito!==false||desmontados.has(r.item.id))return negar();
   const ficha=validarFonte(r.item,fabricados);if(!ficha)return negar();
   const saque=materialDeDesmontagemWilddraw(ficha);if(!saque||materiais[saque.material]+saque.quantidade>MAX_MATERIAL_FORJA_REGIONAL)return negar();
   materiais[saque.material]+=saque.quantidade;const reg={...r,item:{...r.item}};desmontados.set(r.item.id,reg);operacoes.push(reg);
  }else if(r.tipo==="comprar-material"){
   const oferta=ofertaMaterialRegionalWilddraw(r.material),chave=r.dia+":"+r.material;
   if(!oferta||(r.cotacao!==undefined&&!cotacaoHistoricaValidaWilddraw(r.cotacao,conta,r.material,r.diamantes===undefined?"moedas":"diamantes",r.dia))||(r.diamantes!==undefined&&r.diamantes!==(r.cotacao?.final??oferta.precoDiamantes))||!periodoLojaValido(r.dia)||materiais[r.material]>=MAX_MATERIAL_FORJA_REGIONAL||(compras.get(chave)??0)>=oferta.estoque)return negar();
   materiais[r.material]++;compras.set(chave,(compras.get(chave)??0)+1);if(r.diamantes===undefined)despesa+=r.cotacao?.final??oferta.preco;else despesaDiamantes+=r.diamantes;operacoes.push({...r});
  }else if(r.tipo==="troca"){
   if(!reciboTrocaFichaValido(r)||cosmeticoFichaEventoValido(r.produtoId)||!ofertaMaterialRegionalWilddraw(r.produtoId))return negar();
   const m=r.produtoId as MaterialForjaRegionalWilddraw,chave=chaveEstoqueFicha(r),gasto=(gastosFichas.get(r.edicao)??0)+r.custo;
   if(r.custo!==1||materiais[m]>=MAX_MATERIAL_FORJA_REGIONAL||(estoqueFichas.get(chave)??0)>=2||gasto>(saldoFichas.get(r.edicao)??0)||saldoAteDia&&gasto>saldoAteDia(r.edicao,r.dia))return negar();
   materiais[m]++;gastosFichas.set(r.edicao,gasto);estoqueFichas.set(chave,(estoqueFichas.get(chave)??0)+1);operacoes.push({...r});
  }else return negar();
  ids.add(r.id);
 }
 return {ok:true,ledger:{v:1,operacoes},materiais,despesa,despesaDiamantes,compras,gastosFichas,estoqueFichas,fabricados,desmontados};
}
