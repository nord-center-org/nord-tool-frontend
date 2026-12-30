import {desafioMensalWilddraw,festaWilddraw} from "./eventosWilddraw.ts";
import {periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {novaPartidaSaldoWilddraw} from "./saldoWilddraw.ts";
import {lerLedgerFichasEventoWilddraw,edicaoFichaEventoWilddraw,ofertasFichasEdicaoWilddraw,cosmeticoFichaEventoValido,chaveFichasEventoWilddraw,EVENTO_FICHAS_EVENTO_WILDDRAW,MAX_FICHAS_EDICAO,MAX_OPERACOES_FICHAS_EVENTO,reciboParticipacaoFichaValido,operacaoFichaEventoValida,chaveDiaFicha,chaveEstoqueFicha,type ReciboFichaEventoWilddraw,type ReciboParticipacaoFichaEventoWilddraw,type ReciboTrocaFichaEventoWilddraw} from "./ledgerFichasEventoWilddraw.ts";
import {lerForjaRegionalValidadaWilddraw,EVENTO_INVENTARIO_WILDDRAW} from "./dadosInventarioWilddraw.ts";
import {chaveForjaRegionalWilddraw,EVENTO_FORJA_REGIONAL_WILDDRAW,MAX_OPERACOES_FORJA_REGIONAL} from "./ledgerForjaRegionalWilddraw.ts";
import {MAX_MATERIAL_FORJA_REGIONAL,type MaterialForjaRegionalWilddraw} from "./catalogoForjaRegionalWilddraw.ts";
import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {lerCosmeticoCristalinoWilddraw,EVENTO_BAZAR_CRISTALINO_WILDDRAW} from "./bazarCristalinoWilddraw.ts";
import {provaTreinoFichasWilddraw} from "./treinoFichasMotorWilddraw.ts";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";
export {chaveFichasEventoWilddraw,EVENTO_FICHAS_EVENTO_WILDDRAW,type ReciboFichaEventoWilddraw,type ReciboParticipacaoFichaEventoWilddraw,type ReciboTrocaFichaEventoWilddraw} from "./ledgerFichasEventoWilddraw.ts";
export const novaOperacaoFichaEventoWilddraw=novaPartidaSaldoWilddraw;
type S=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"length"|"key"|"removeItem">>;
type Ambiente={storage?:S;lock?:LockEconomiaWilddraw;agora?:()=>Date};
const contaValida=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
const storagePadrao=():S|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
const prefixoPendencia=(conta:number)=>"nord:wilddraw:ficha-evento-pendente:v1:"+conta+":";
const chavePendencia=(r:ReciboParticipacaoFichaEventoWilddraw)=>prefixoPendencia(r.conta)+r.id;
function avisar(conta:number,material=false){
 try{if(typeof window!=="undefined")for(const e of [EVENTO_FICHAS_EVENTO_WILDDRAW,EVENTO_BAZAR_CRISTALINO_WILDDRAW,...(material?[EVENTO_FORJA_REGIONAL_WILDDRAW,EVENTO_INVENTARIO_WILDDRAW]:[])])window.dispatchEvent(new CustomEvent(e,{detail:conta}));}catch{/* confirmado */}
}
export function consultarFichasEventoWilddraw(conta?:number,agora=new Date(),s:S|undefined=storagePadrao()){
 const dia=periodoLojaWilddraw(agora),l=contaValida(conta)&&s?lerLedgerFichasEventoWilddraw(conta,s):null,forja=contaValida(conta)&&s?lerForjaRegionalValidadaWilddraw(conta,s):null;
 const ok=!!l?.ok&&!!forja?.ok,historico:ReciboFichaEventoWilddraw[]=[...(l?.ok?l.ledger.operacoes:[]),...(forja?.ok?forja.ledger.operacoes.filter((r):r is ReciboTrocaFichaEventoWilddraw=>r.tipo==="troca"):[])].sort((a,b)=>a.dia.localeCompare(b.dia));
 const atuais=[desafioMensalWilddraw(agora).evento.edicao,festaWilddraw(agora).edicao].filter((x):x is string=>!!x),ids=[...new Set([...atuais,...historico.map(r=>r.edicao)])];
 const edicoes=ids.flatMap(id=>{
  const ativa=atuais.includes(id),data=ativa?dia:historico.find(r=>r.edicao===id)?.dia;if(!data)return [];
  const e=edicaoFichaEventoWilddraw(id,data);if(!e)return [];
  const saldo=Math.max(0,(l?.ok?l.saldos.get(id)??0:0)-(forja?.ok?forja.gastosFichas.get(id)??0:0));
  return [{...e,ativa,saldo,recebeuHoje:!!l?.ok&&l.dias.has(chaveDiaFicha(id,dia)),dia:data}];
 });
 const ofertas=edicoes.flatMap(e=>ofertasFichasEdicaoWilddraw(e.edicao,e.dia).flatMap(o=>{
  const possui=o.tipo==="cosmetico"&&!!l?.ok&&l.cosmeticos.has(o.produtoId);
  if(!e.ativa&&(!possui||!historico.some(r=>r.tipo==="troca"&&r.edicao===e.edicao&&r.produtoId===o.produtoId)))return [];
  const restante=possui?0:o.estoque-(forja?.ok?forja.estoqueFichas.get(chaveEstoqueFicha({edicao:e.edicao,dia,produtoId:o.produtoId}))??0:0);
  const motivo=!ok?"Conta ou histórico indisponível.":possui?"Cosmético já adquirido.":!e.ativa?"Edição encerrada.":restante<=0?"Estoque diário esgotado.":o.tipo==="material"&&forja?.ok&&forja.materiais[o.produtoId as MaterialForjaRegionalWilddraw]>=MAX_MATERIAL_FORJA_REGIONAL?"Limite de material atingido.":e.saldo<o.custo?"Fichas insuficientes.":"";
  return [{...o,edicao:e.edicao,ativa:e.ativa,possui,restante,podeTrocar:!motivo,motivo}];
 }));
 return {ok,motivo:ok?undefined:"Conta ou histórico indisponível.",dia,edicoes,ofertas,historico,cosmetico:lerCosmeticoCristalinoWilddraw(conta,s)};
}
type StatusFicha="recebida"|"duplicada"|"invalida"|"falha"|"indeterminada";
function limparPendencia(r:ReciboParticipacaoFichaEventoWilddraw,s:S){try{s.removeItem?.(chavePendencia(r));}catch{/* entrega confirmada */}}
function guardarPendencia(r:ReciboParticipacaoFichaEventoWilddraw,s:S){
 try{
  if(s.getItem(chavePendencia(r))!==null)return;
  const max=Math.min(s.length??0,100000);let n=0;for(let i=0;i<max;i++)if(s.key?.(i)?.startsWith(prefixoPendencia(r.conta)))n++;
  if(n<128)s.setItem(chavePendencia(r),JSON.stringify(r));
 }catch{/* ainda tentar gravação direta */}
}
/** Consumido só por sessão WeakMap terminada na simulação, ou por pendência
 * gerada por essa mesma prova. Não há endpoint de concessão nem saldo cliente. */
async function confirmarFicha(r:ReciboParticipacaoFichaEventoWilddraw,s:S,lock:LockEconomiaWilddraw):Promise<StatusFicha>{
 try{return await lock(chaveEconomiaWilddraw(r.conta),()=>{
  const l=lerLedgerFichasEventoWilddraw(r.conta,s);if(!l.ok)return "falha";
  const anterior=l.ledger.operacoes.find(v=>v.id===r.id);
  if(anterior&&(anterior.tipo!=="participacao"||anterior.edicao!==r.edicao||anterior.dia!==r.dia||anterior.passo!==r.passo||anterior.fases!==r.fases||anterior.abates!==r.abates||anterior.vitoria!==r.vitoria))return "invalida";
  if(anterior||l.dias.has(chaveDiaFicha(r.edicao,r.dia))||(l.ganhos.get(r.edicao)??0)>=MAX_FICHAS_EDICAO){limparPendencia(r,s);return "duplicada";}
  if(l.ledger.operacoes.length>=MAX_OPERACOES_FICHAS_EVENTO)return "falha";
  const raw=JSON.stringify({v:1,operacoes:[...l.ledger.operacoes,r]});if(!lerLedgerFichasEventoWilddraw(r.conta,s,raw).ok)return "invalida";
  try{s.setItem(chaveFichasEventoWilddraw(r.conta),raw);}catch{
   const k=lerLedgerFichasEventoWilddraw(r.conta,s);if(!k.ok)return "indeterminada";if(!k.ledger.operacoes.some(v=>v.id===r.id))return "falha";
  }
  const k=lerLedgerFichasEventoWilddraw(r.conta,s);if(!k.ok||!k.ledger.operacoes.some(v=>v.id===r.id))return "indeterminada";
  limparPendencia(r,s);avisar(r.conta);return "recebida";
 });}catch{return "falha";}
}
export async function registrarFichaTreinoWilddraw(conta:number|undefined,e:EstadoLimiar,ambiente:Ambiente={}):Promise<StatusFicha>{
 const r=provaTreinoFichasWilddraw(e),s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!contaValida(conta)||!r||r.conta!==conta||!reciboParticipacaoFichaValido(r)||!s)return "invalida";
 guardarPendencia(r,s);return lock?confirmarFicha(r,s,lock):"falha";
}
/** A confirmação pendente sobrevive reload, sem conceder outro treino ou
 * confundir vencimento com a data da recuperação. */
export async function recuperarFichasPendentesWilddraw(conta?:number,ambiente:Ambiente={}){
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!contaValida(conta)||!s||!lock)return;
 const pendentes:ReciboParticipacaoFichaEventoWilddraw[]=[];
 try{for(let i=0;i<Math.min(s.length??0,100000)&&pendentes.length<128;i++){
  const k=s.key?.(i);if(!k?.startsWith(prefixoPendencia(conta)))continue;
  try{const r=JSON.parse(s.getItem(k)??"null");if(reciboParticipacaoFichaValido(r)&&r.conta===conta&&k===chavePendencia(r))pendentes.push(r);}catch{/* entrada inválida não bloqueia as demais */}
 }}catch{/* preservar entradas existentes */}
 for(const r of pendentes)await confirmarFicha(r,s,lock);
}
type ResultadoTroca={ok:true;status:"trocado"|"duplicado";recibo:ReciboTrocaFichaEventoWilddraw}|{ok:false;status:"invalido"|"conflito"|"saldo"|"estoque"|"falha"|"indeterminado";motivo:string};
const negar=(status:Extract<ResultadoTroca,{ok:false}>["status"],motivo:string):ResultadoTroca=>({ok:false,status,motivo});
export async function executarTrocaFichaEventoWilddraw(conta:number|undefined,p:{operacaoId:string;edicao:string;produtoId:string;dia:string},ambiente:Ambiente={}):Promise<ResultadoTroca>{
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!contaValida(conta)||!s||!p||!operacaoFichaEventoValida(p.operacaoId)||typeof p.edicao!=="string"||typeof p.produtoId!=="string"||typeof p.dia!=="string")return negar("invalido","Pedido de troca inválido.");
 if(!lock)return negar("falha","Proteção exclusiva da conta indisponível.");
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
  const l=lerLedgerFichasEventoWilddraw(conta,s),f=lerForjaRegionalValidadaWilddraw(conta,s);if(!l.ok||!f.ok)return negar("falha","Histórico indisponível.");
  const anterior=l.ledger.operacoes.find(r=>r.id===p.operacaoId)??f.ledger.operacoes.find(r=>r.id===p.operacaoId);
  if(anterior)return anterior.tipo==="troca"&&anterior.edicao===p.edicao&&anterior.produtoId===p.produtoId&&anterior.dia===p.dia?{ok:true,status:"duplicado",recibo:anterior}:negar("conflito","Identificador já utilizado.");
  const agora=ambiente.agora?.()??new Date(),q=consultarFichasEventoWilddraw(conta,agora,s);
  if(q.dia!==p.dia)return negar("conflito","O balcão virou. Atualize a edição.");
  const oferta=q.ofertas.find(o=>o.edicao===p.edicao&&o.produtoId===p.produtoId&&o.ativa);
  if(!oferta?.podeTrocar)return negar(oferta&&oferta.restante<=0?"estoque":oferta&&q.edicoes.find(e=>e.edicao===p.edicao)!.saldo<oferta.custo?"saldo":"invalido",oferta?.motivo??"Oferta indisponível.");
  const r:ReciboTrocaFichaEventoWilddraw={id:p.operacaoId,conta,tipo:"troca",edicao:p.edicao,produtoId:p.produtoId,dia:p.dia,custo:oferta.custo};
  const material=!cosmeticoFichaEventoValido(p.produtoId),chave=material?chaveForjaRegionalWilddraw(conta):chaveFichasEventoWilddraw(conta);
  const ops=material?f.ledger.operacoes:l.ledger.operacoes;
  if(ops.length>=(material?MAX_OPERACOES_FORJA_REGIONAL:MAX_OPERACOES_FICHAS_EVENTO))return negar("falha","Limite seguro do histórico atingido.");
  const raw=JSON.stringify({v:1,operacoes:[...ops,r]});
  if(material?!lerForjaRegionalValidadaWilddraw(conta,s,raw).ok:!lerLedgerFichasEventoWilddraw(conta,s,raw).ok)return negar("falha","Recibo não validado.");
  const ler=()=>material?lerForjaRegionalValidadaWilddraw(conta,s):lerLedgerFichasEventoWilddraw(conta,s);
  try{s.setItem(chave,raw);}catch{const depois=ler();if(!depois.ok)return negar("indeterminado","Reenvie o mesmo pedido.");if(!depois.ledger.operacoes.some(v=>v.id===r.id))return negar("falha","Nenhuma troca confirmada.");}
  const depois=ler();if(!depois.ok||!depois.ledger.operacoes.some(v=>v.id===r.id))return negar("indeterminado","Reenvie o mesmo pedido.");
  avisar(conta,material);return {ok:true,status:"trocado",recibo:r};
 });}catch{return negar("falha","Acesso exclusivo indisponível.");}
}
