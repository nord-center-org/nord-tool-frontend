import {criarCotadorWilddraw,cotarWilddraw,mesmaCotacaoWilddraw,type CotacaoWilddraw} from "./cotacoesWilddraw.ts";
import {FAMILIARES_PERMANENTES_WILDDRAW,familiarPermanenteWilddraw,ofertaFamiliarPermanenteWilddraw,parceiroCompativelWilddraw} from "./catalogoFamiliaresPermanentesWilddraw.ts";
import {lerLedgerFamiliaresPermanentesWilddraw,chaveFamiliaresPermanentesWilddraw,EVENTO_FAMILIARES_PERMANENTES_WILDDRAW,idOperacaoFamiliarValida,idItemFamiliarWilddraw,type ReciboFamiliarPermanenteWilddraw} from "./ledgerFamiliaresPermanentesWilddraw.ts";
import {lerRecompensasWilddraw} from "./recompensasCapituloWilddraw.ts";
import {CAPACIDADE_INVENTARIO,EVENTO_INVENTARIO_WILDDRAW,lerInventarioValidadoWilddraw,fichaEquipamento} from "./dadosInventarioWilddraw.ts";
import {atributosPecaAprimoradaWilddraw,niveisReforcosWilddraw,saldoDisponivelAposReforcosWilddraw,EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw.ts";
import {lerAprimoramentosDaContaWilddraw} from "./aprimoramentosWilddraw.ts";
import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {novaPartidaSaldoWilddraw,type SaldoWilddraw} from "./saldoWilddraw.ts";
import type {SnapshotFamiliarPermanenteWilddraw} from "./familiarPermanentePartidaWilddraw.ts";
export {chaveFamiliaresPermanentesWilddraw,EVENTO_FAMILIARES_PERMANENTES_WILDDRAW,idItemFamiliarWilddraw,type ReciboFamiliarPermanenteWilddraw} from "./ledgerFamiliaresPermanentesWilddraw.ts";
export const novaOperacaoFamiliarPermanenteWilddraw=novaPartidaSaldoWilddraw;
type StorageFamiliar=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length">>;
type Ambiente={storage?:StorageFamiliar;lock?:LockEconomiaWilddraw;agora?:Date};
export type PedidoFamiliarPermanenteWilddraw={operacaoId:string;produtoId:string;cotacao?:CotacaoWilddraw};
export type ResultadoFamiliarPermanenteWilddraw={ok:true;status:"comprado"|"duplicado";recibo:ReciboFamiliarPermanenteWilddraw;saldo:SaldoWilddraw;pendente:boolean}|{ok:false;status:"invalido"|"conflito"|"saldo"|"cheio"|"falha"|"indeterminado";motivo:string};
const contaValida=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0;
function storagePadrao(){try{return globalThis.localStorage;}catch{return undefined;}}
const negar=(status:Extract<ResultadoFamiliarPermanenteWilddraw,{ok:false}>["status"],motivo:string):ResultadoFamiliarPermanenteWilddraw=>({ok:false,status,motivo});
const maxItens=CAPACIDADE_INVENTARIO.bolsa+CAPACIDADE_INVENTARIO.deposito;
export function consultarFamiliaresPermanentesWilddraw(conta?:number,s:StorageFamiliar|undefined=storagePadrao(),agora=new Date()){
 const l=contaValida(conta)&&s?lerLedgerFamiliaresPermanentesWilddraw(conta,s):null,provas=contaValida(conta)&&s?lerRecompensasWilddraw(conta,s):null;
 const inv=lerInventarioValidadoWilddraw(conta,s),n=niveisReforcosWilddraw(conta,s),carteira=saldoDisponivelAposReforcosWilddraw(conta,s);
 const ok=!!l?.ok&&!!provas&&!!inv&&n.ok&&carteira.ok,saldo=carteira.ok?carteira.saldo:{moedas:0,diamantes:0};
 const cotar=criarCotadorWilddraw(conta,agora,s),familiares=FAMILIARES_PERMANENTES_WILDDRAW.map(familiar=>{
  const liberado=!!provas?.some(r=>r.bioma===familiar.bioma),possui=!!l?.ok&&l.adquiridos.has(familiar.id),possuiEquipamento=!!l?.ok&&l.adquiridos.has(familiar.equipamento.id);
  const item=inv?.itens.find(i=>i.ficha===familiar.id&&i.companheiro),itemEquipamento=inv?.itens.find(i=>i.ficha===familiar.equipamento.id&&i.companheiro);
  const comum=!ok?"Entre na conta ou verifique o histórico.":!liberado?"Conclua um capítulo neste bioma.":!inv||inv.itens.length>=maxItens?"Mochila e depósito cheios.":"";
  const cotacao=cotar(familiar.id,"moedas"),cotacaoEquipamento=cotar(familiar.equipamento.id,"moedas");
  const motivo=possui?"Familiar já adquirido.":comum||(saldo.moedas<(cotacao?.final??familiar.custo)?"Moedas insuficientes.":"");
  const motivoEquipamento=possuiEquipamento?"Peça já adquirida.":comum||(!possui?"Adquira o familiar primeiro.":saldo.moedas<(cotacaoEquipamento?.final??familiar.custoEquipamento)?"Moedas insuficientes.":"");
  return {familiar,cotacao,cotacaoEquipamento,liberado,motivo,motivoEquipamento,possui,possuiEquipamento,item,itemEquipamento,nivel:item&&n.ok?n.niveis.get(item.id)??0:0,nivelEquipamento:itemEquipamento&&n.ok?n.niveis.get(itemEquipamento.id)??0:0,equipado:!!item&&inv?.equipados.familiar===item.id,equipamentoEquipado:!!itemEquipamento&&inv?.equipados.familiarEquip===itemEquipamento.id,podeComprar:!motivo,podeComprarEquipamento:!motivoEquipamento};
 });
 return {ok,motivo:!ok?"Histórico, conta ou carteira indisponível.":undefined,saldo,familiares,historico:l?.ok?l.ledger.operacoes:[]};
}
export async function executarCompraFamiliarPermanenteWilddraw(conta:number|undefined,p:PedidoFamiliarPermanenteWilddraw,ambiente:Ambiente={}):Promise<ResultadoFamiliarPermanenteWilddraw>{
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!contaValida(conta)||!s||!p||!idOperacaoFamiliarValida(p.operacaoId)||typeof p.produtoId!=="string")return negar("invalido","Pedido de familiar inválido.");
 if(!lock)return negar("falha","Companhia indisponível sem proteção exclusiva da conta.");
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
  const l=lerLedgerFamiliaresPermanentesWilddraw(conta,s),provas=lerRecompensasWilddraw(conta,s),inv=lerInventarioValidadoWilddraw(conta,s),carteira=saldoDisponivelAposReforcosWilddraw(conta,s);
  if(!l.ok||!provas||!inv||!carteira.ok)return negar("falha","Histórico, inventário ou carteira inválidos.");
  const anterior=l.ledger.operacoes.find(r=>r.id===p.operacaoId);
  if(anterior&&(anterior.produtoId!==p.produtoId||anterior.cotacao&&p.cotacao&&!mesmaCotacaoWilddraw(p.cotacao,anterior.cotacao)))return negar("conflito","Identificador já usado para outra compra.");
  const existente=anterior??l.adquiridos.get(p.produtoId);
  if(existente)return {ok:true,status:"duplicado",recibo:existente,saldo:carteira.saldo,pendente:!inv.itens.some(i=>i.id===idItemFamiliarWilddraw(existente))};
  const oferta=ofertaFamiliarPermanenteWilddraw(p.produtoId);if(!oferta)return negar("invalido","Companheiro desconhecido.");
  const prova=provas.find(r=>r.bioma===oferta.familiar.bioma);if(!prova)return negar("invalido","Conclua um capítulo neste bioma primeiro.");
  if(p.produtoId!==oferta.familiar.id&&!l.adquiridos.has(oferta.familiar.id))return negar("invalido","Adquira o familiar primeiro.");
  if(inv.itens.length>=maxItens)return negar("cheio","Mochila e depósito cheios.");
  const cotacao=cotarWilddraw(conta,p.produtoId,"moedas",ambiente.agora??new Date(),s);if(!cotacao||p.cotacao!==undefined&&!mesmaCotacaoWilddraw(p.cotacao,cotacao))return negar("conflito","Cotação alterada. Atualize o balcão.");
  if(carteira.saldo.moedas<cotacao.final)return negar("saldo","Moedas insuficientes.");
  const recibo:ReciboFamiliarPermanenteWilddraw={id:p.operacaoId,conta,produtoId:p.produtoId,moedas:cotacao.final,prova:{...prova},cotacao};
  const raw=JSON.stringify({v:1,operacoes:[...l.ledger.operacoes,recibo]});
  if(!lerLedgerFamiliaresPermanentesWilddraw(conta,s,raw).ok)return negar("falha","Não foi possível validar a compra.");
  try{s.setItem(chaveFamiliaresPermanentesWilddraw(conta),raw);}catch{
    const d=lerLedgerFamiliaresPermanentesWilddraw(conta,s);if(!d.ok)return negar("indeterminado","Não foi possível confirmar. Reenvie o mesmo pedido.");
    if(!d.ledger.operacoes.some(r=>r.id===recibo.id))return negar("falha","Nenhuma compra confirmada.");
  }
  const c=lerLedgerFamiliaresPermanentesWilddraw(conta,s);if(!c.ok||!c.ledger.operacoes.some(r=>r.id===recibo.id))return negar("indeterminado","Reenvie o mesmo pedido para confirmar.");
  const depois=lerInventarioValidadoWilddraw(conta,s);
  try{if(typeof window!=="undefined")for(const ev of [EVENTO_FAMILIARES_PERMANENTES_WILDDRAW,EVENTO_INVENTARIO_WILDDRAW,EVENTO_REFORCOS_WILDDRAW])window.dispatchEvent(new CustomEvent(ev,{detail:conta}));}catch{/* confirmado */}
  return {ok:true,status:"comprado",recibo,saldo:{moedas:carteira.saldo.moedas-cotacao.final,diamantes:carteira.saldo.diamantes},pendente:!depois?.itens.some(i=>i.id===idItemFamiliarWilddraw(recibo))};
 });}catch{return negar("falha","Não foi possível obter acesso exclusivo à companhia.");}
}
/** Snapshot privado da conta local, somente para a próxima campanha. */
export function familiarPermanenteDaContaWilddraw(conta?:number,s:StorageFamiliar|undefined=storagePadrao()):SnapshotFamiliarPermanenteWilddraw|undefined{
 if(!contaValida(conta)||!s)return undefined;
 const inv=lerInventarioValidadoWilddraw(conta,s),n=niveisReforcosWilddraw(conta,s),a=lerAprimoramentosDaContaWilddraw(conta,s);
 if(!inv||!n.ok||!a.ok)return undefined;
 const item=inv.itens.find(i=>i.id===inv.equipados.familiar&&i.companheiro),f=familiarPermanenteWilddraw(item?.ficha);if(!item||!f)return undefined;
 const gear=inv.itens.find(i=>i.id===inv.equipados.familiarEquip&&i.companheiro&&parceiroCompativelWilddraw(f.id,i.ficha));
 const nivel=n.niveis.get(item.id)??0,nivelEquipamento=gear?n.niveis.get(gear.id)??0:0;
 const forca=(atributosPecaAprimoradaWilddraw(f.produto,nivel,a.bonus.get(item.id)).familiar??0)+(gear?(atributosPecaAprimoradaWilddraw(fichaEquipamento(gear.ficha)!,nivelEquipamento,a.bonus.get(gear.id)).familiar??0):0);
 return {id:f.id,nivel,...(gear?{equipamento:gear.ficha}:{}),nivelEquipamento,forca:Math.min(.25,Math.max(0,forca/100)),proximo:60};
}
