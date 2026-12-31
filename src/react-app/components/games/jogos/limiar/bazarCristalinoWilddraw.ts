import {chaveTituloConquistaWilddraw} from "./ledgerConquistasCombateWilddraw.ts";
import {cosmeticoConquistaWilddraw} from "./catalogoCristalinoWilddraw.ts";
import {lerLedgerFichasEventoWilddraw,cosmeticoFichaEventoValido} from "./ledgerFichasEventoWilddraw.ts";
import {criarCotadorWilddraw,type CotacaoWilddraw} from "./cotacoesWilddraw.ts";
import {PRODUTOS_CRISTALINOS_WILDDRAW,produtoCristalinoWilddraw,cosmeticoCristalinoValido,type CosmeticoCristalinoId} from "./catalogoCristalinoWilddraw.ts";
import {chaveEstoqueLojaWilddraw,edicaoBazarCristalinoWilddraw,periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {lerLedgerLojaWilddraw,type ReciboLojaWilddraw} from "./ledgerLojaWilddraw.ts";
import {executarLojaWilddraw} from "./transacoesLojaWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw} from "./reforcosWilddraw.ts";
import {lerInventarioValidadoWilddraw,lerForjaRegionalValidadaWilddraw,CAPACIDADE_INVENTARIO} from "./dadosInventarioWilddraw.ts";
import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {novaPartidaSaldoWilddraw} from "./saldoWilddraw.ts";
export const EVENTO_BAZAR_CRISTALINO_WILDDRAW="nord:wilddraw:bazar-cristalino:alterado";
export const chaveCosmeticoCristalinoWilddraw=(conta:number)=>"nord:wilddraw:cosmetico-cristalino:v1:"+conta;
export const novaOperacaoCristalinaWilddraw=novaPartidaSaldoWilddraw;
export const novaOperacaoBazarCristalinoWilddraw=novaPartidaSaldoWilddraw;
type S=Pick<Storage,"getItem"|"setItem"|"length"|"key">;
type Ambiente={storage?:S;lock?:LockEconomiaWilddraw;agora?:()=>Date};
const valido=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
const storagePadrao=()=>{try{return globalThis.localStorage;}catch{return undefined;}};
function possuiCosmeticoConquista(conta:number,id:unknown,s:Pick<Storage,"getItem">){const c=cosmeticoConquistaWilddraw(id);return !!c&&s.getItem(chaveTituloConquistaWilddraw(conta,c.titulo))==="1";}
export function lerCosmeticoCristalinoWilddraw(conta?:number,s:Pick<Storage,"getItem">|undefined=storagePadrao()):CosmeticoCristalinoId|undefined{
 if(!valido(conta)||!s)return undefined;
 try{
  const r=lerLedgerLojaWilddraw(conta,s),id=s.getItem(chaveCosmeticoCristalinoWilddraw(conta));
  if(!cosmeticoCristalinoValido(id))return undefined;const fichas=cosmeticoFichaEventoValido(id)?lerLedgerFichasEventoWilddraw(conta,s):null;return (possuiCosmeticoConquista(conta,id,s)||fichas?.ok&&fichas.cosmeticos.has(id)&&lerForjaRegionalValidadaWilddraw(conta,s).ok||r.ok&&r.ledger.operacoes.some(v=>v.produto===id&&v.conta===conta))?id:undefined;
 }catch{return undefined;}
}
export function consultarBazarCristalinoWilddraw(conta?:number,agora=new Date(),s:S|undefined=storagePadrao()){
 const dia=periodoLojaWilddraw(agora),saldoLeitura=saldoDisponivelAposReforcosWilddraw(conta,s),l=valido(conta)&&s?lerLedgerLojaWilddraw(conta,s):null,inv=lerInventarioValidadoWilddraw(conta,s);
 const ok=saldoLeitura.ok&&!!l?.ok&&!!inv,saldo=saldoLeitura.ok?saldoLeitura.saldo:{moedas:0,diamantes:0};
 const historico:ReciboLojaWilddraw[]=l?.ok?l.ledger.operacoes.filter(r=>!!produtoCristalinoWilddraw(r.produto)):[];
 const cotar=criarCotadorWilddraw(conta,agora,s),ofertas=PRODUTOS_CRISTALINOS_WILDDRAW.map(produto=>{
  const evento=produto.calendario?edicaoBazarCristalinoWilddraw(dia):undefined;
  const cotacao=cotar(produto.id,"diamantes",evento);
  const possui=historico.some(r=>r.produto===produto.id),restante=produto.tipo==="cosmetico"&&possui?0:produto.estoque-(l?.ok?l.vendidos.get(chaveEstoqueLojaWilddraw(dia,produto.id,evento))??0:0);
  const motivo=!ok?"Conta ou histórico indisponível.":produto.calendario&&!evento?"Evento indisponível.":possui&&produto.tipo==="cosmetico"?"Cosmético já adquirido.":restante<=0?"Estoque diário esgotado.":produto.tipo==="equipamento"&&inv&&inv.itens.length>=CAPACIDADE_INVENTARIO.bolsa+CAPACIDADE_INVENTARIO.deposito?"Inventário cheio.":saldo.diamantes<(cotacao?.final??produto.preco)?"Diamantes insuficientes.":"";
  return {produto,cotacao,evento,restante,possui,podeComprar:!motivo,motivo};
 });
 return {ok,motivo:ok?undefined:"Conta ou histórico indisponível.",dia,saldo,ofertas,cosmetico:lerCosmeticoCristalinoWilddraw(conta,s),historico};
}
function avisar(conta:number){try{if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO_BAZAR_CRISTALINO_WILDDRAW,{detail:conta}));}catch{/* confirmado */}}
export async function executarCompraCristalinaWilddraw(conta:number|undefined,p:{operacaoId:string;produto:string;dia:string;evento?:string;cotacao?:CotacaoWilddraw},ambiente:Ambiente={}){
 if(!p||!produtoCristalinoWilddraw(p.produto))return {ok:false as const,status:"invalido" as const,motivo:"Produto cristalino desconhecido."};
 const r=await executarLojaWilddraw(conta,{...p,tipo:"compra"},ambiente);
 if(r.ok&&valido(conta))avisar(conta);return r;
}
export async function equiparCosmeticoCristalinoWilddraw(conta:number|undefined,id:string|null,ambiente:Ambiente={}):Promise<{ok:boolean;motivo?:string}>{
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!valido(conta)||!s||!lock||id!==null&&!cosmeticoCristalinoValido(id))return {ok:false,motivo:"Cosmético ou acesso exclusivo indisponível."};
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
  const l=lerLedgerLojaWilddraw(conta,s),fichas=cosmeticoFichaEventoValido(id)?lerLedgerFichasEventoWilddraw(conta,s):null;if(id!==null&&!(possuiCosmeticoConquista(conta,id,s)||fichas?.ok&&fichas.cosmeticos.has(id)&&lerForjaRegionalValidadaWilddraw(conta,s).ok||l.ok&&l.ledger.operacoes.some(v=>v.produto===id&&v.conta===conta)))return {ok:false,motivo:"Posse do cosmético não confirmada."};
  try{s.setItem(chaveCosmeticoCristalinoWilddraw(conta),id??"");}catch{/* confirma leitura antes de declarar sucesso */}
  if((lerCosmeticoCristalinoWilddraw(conta,s)??null)!==id)return {ok:false,motivo:"Não foi possível salvar a aparência."};
  avisar(conta);return {ok:true};
 });}catch{return {ok:false,motivo:"Acesso exclusivo indisponível."};}
}
