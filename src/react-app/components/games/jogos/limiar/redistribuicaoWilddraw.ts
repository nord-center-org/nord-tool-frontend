import {adquirirEvolucaoWilddraw,lerEvolucaoWilddraw,lerRegistroRedistribuicaoWilddraw,chaveEvolucaoWilddraw,EVENTO_EVOLUCAO_WILDDRAW,CUSTO_REDISTRIBUICAO_WILDDRAW,type ReciboRedistribuicaoWilddraw,type RegistroEvolucaoV2} from "./evolucaoPermanenteWilddraw.ts";
import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw,EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw.ts";
import {novaPartidaSaldoWilddraw} from "./saldoWilddraw.ts";
import {lerCampanhaWilddraw} from "./campanhaWilddraw.ts";
export {EVENTO_EVOLUCAO_WILDDRAW,chaveEvolucaoWilddraw,type ReciboRedistribuicaoWilddraw} from "./evolucaoPermanenteWilddraw.ts";
export const novaOperacaoRedistribuicaoWilddraw=novaPartidaSaldoWilddraw;
type S=Pick<Storage,"getItem"|"setItem">;
type Ambiente={storage?:S;lock?:LockEconomiaWilddraw};
const valido=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
function storagePadrao():S|undefined{try{return globalThis.localStorage;}catch{return undefined;}}
const notificar=(conta:number)=>{try{if(typeof window!=="undefined")for(const event of [EVENTO_EVOLUCAO_WILDDRAW,EVENTO_REFORCOS_WILDDRAW])window.dispatchEvent(new CustomEvent(event,{detail:conta}));}catch{/* confirmado */}};
export function consultarRedistribuicaoWilddraw(conta?:number,s=storagePadrao()){
 const estado=lerEvolucaoWilddraw(conta,s),carteira=saldoDisponivelAposReforcosWilddraw(conta,s),r=valido(conta)&&s?lerRegistroRedistribuicaoWilddraw(conta,s):null;
 const ok=!!r?.ok&&carteira.ok&&estado.salvo,saldo=carteira.ok?carteira.saldo:{moedas:0,diamantes:0};
 const motivo=!ok?"Histórico ou campanha indisponível.":!estado.investimentos.length?"Não há pontos investidos.":r?.ok&&r.historico.length>=2400?"Limite seguro de histórico atingido.":undefined;
 return {ok,estado,saldo,custo:CUSTO_REDISTRIBUICAO_WILDDRAW,podeRedistribuir:!motivo&&saldo.moedas>=CUSTO_REDISTRIBUICAO_WILDDRAW,custoDiamantes:2,podeRedistribuirDiamantes:!motivo&&saldo.diamantes>=2,motivo:motivo??(saldo.moedas<CUSTO_REDISTRIBUICAO_WILDDRAW?"Moedas insuficientes.":undefined),motivoDiamantes:motivo??(saldo.diamantes<2?"Diamantes insuficientes.":undefined),historico:r?.ok?r.historico:[],epoch:estado.epoch};
}
export async function adquirirEvolucaoProtegidaWilddraw(conta:number|undefined,id:string,grau:number,epochEsperado:number,ambiente:Ambiente={}){
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!valido(conta)||!s||!lock)return "falha" as const;
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
  if(lerEvolucaoWilddraw(conta,s).epoch!==epochEsperado)return "conflito" as const;
  const r=adquirirEvolucaoWilddraw(conta,id,grau,s);if(r==="adquirido")notificar(conta);return r;
 });}catch{return "falha" as const;}
}
type Resultado={ok:true;status:"redistribuido"|"duplicado";recibo:ReciboRedistribuicaoWilddraw}|{ok:false;status:"invalido"|"saldo"|"conflito"|"falha"|"indeterminado";motivo:string};
const negar=(status:Extract<Resultado,{ok:false}>["status"],motivo:string):Resultado=>({ok:false,status,motivo});
export async function executarRedistribuicaoWilddraw(conta:number|undefined,p:{operacaoId:string;epochEsperado:number;moeda?:"diamantes"},ambiente:Ambiente={}):Promise<Resultado>{
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!valido(conta)||!s||!p||typeof p.operacaoId!=="string"||!/^[0-9a-f]{32}$/.test(p.operacaoId)||!Number.isInteger(p.epochEsperado)||p.epochEsperado<0||(p.moeda!==undefined&&p.moeda!=="diamantes"))return negar("invalido","Pedido inválido.");
 if(!lock)return negar("falha","Proteção exclusiva da conta indisponível.");
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
  const r=lerRegistroRedistribuicaoWilddraw(conta,s);if(!r.ok)return negar("falha",r.motivo);
  const anterior=r.historico.find(v=>v.id===p.operacaoId);
  if(anterior)return anterior.epoch===p.epochEsperado+1&&(anterior.diamantes!==undefined)===(p.moeda==="diamantes")?{ok:true,status:"duplicado",recibo:anterior}:negar("conflito","Identificador já usado.");
  const q=consultarRedistribuicaoWilddraw(conta,s);
  if(q.epoch!==p.epochEsperado)return negar("conflito","A árvore mudou em outra tela. Atualize a consulta.");
  if(p.moeda==="diamantes"?!q.podeRedistribuirDiamantes:!q.podeRedistribuir)return negar(q.ok&&q.estado.investimentos.length&&(p.moeda==="diamantes"?q.saldo.diamantes<2:q.saldo.moedas<q.custo)?"saldo":"invalido",(p.moeda==="diamantes"?q.motivoDiamantes:q.motivo)??"Serviço indisponível.");
  const campanha=lerCampanhaWilddraw(s,String(conta));if(!campanha)return negar("falha","Campanha indisponível.");
  const recibo:ReciboRedistribuicaoWilddraw={id:p.operacaoId,conta,epoch:q.epoch+1,pontos:q.estado.investimentos.length,custo:60,...(p.moeda==="diamantes"?{diamantes:2 as const}:{})};
  const registro:RegistroEvolucaoV2={v:2,conta,raiz:campanha.raiz,investimentos:[],historico:[...r.historico,recibo]};
  try{s.setItem(chaveEvolucaoWilddraw(conta),JSON.stringify(registro));}catch{
    const depois=lerRegistroRedistribuicaoWilddraw(conta,s);if(!depois.ok)return negar("indeterminado","Reenvie o mesmo pedido.");
    if(!depois.historico.some(v=>v.id===recibo.id))return negar("falha","Nenhuma alteração confirmada.");
  }
  const depois=lerRegistroRedistribuicaoWilddraw(conta,s);
  if(!depois.ok||!depois.historico.some(v=>v.id===recibo.id))return negar("indeterminado","Reenvie o mesmo pedido.");
  notificar(conta);return {ok:true,status:"redistribuido",recibo};
 });}catch{return negar("falha","Acesso exclusivo indisponível.");}
}
