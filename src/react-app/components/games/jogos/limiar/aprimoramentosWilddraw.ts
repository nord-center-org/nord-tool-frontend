import {CUSTO_ENCANTO_CRISTALINO_WILDDRAW,moedaDiamanteValida} from "./catalogoCristalinoWilddraw.ts";
import {GEMAS_WILDDRAW,ENCANTOS_WILDDRAW,MAX_GEMA_WILDDRAW,gemaWilddraw,encantoWilddraw,custoEncantoWilddraw,encaixesLiberadosWilddraw,maxEncaixesWilddraw,gemaDoSaqueWilddraw,gemasVaziasWilddraw,type GemaIdWilddraw,type EncantoIdWilddraw,type VisualAprimoramentoWilddraw,type VisualAprimoramentosWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import {chaveAprimoramentosWilddraw,EVENTO_APRIMORAMENTOS_WILDDRAW,MAX_OPERACOES_APRIMORAMENTO,idOperacaoAprimoramentoValido,idGemaSaqueWilddraw,lerLedgerAprimoramentosWilddraw,bonusDaPecaAprimoradaWilddraw,type ReciboAprimoramentoWilddraw,type ReciboGemaWilddraw,type LeituraAprimoramentosWilddraw} from "./ledgerAprimoramentosWilddraw.ts";
import {EVENTO_INVENTARIO_WILDDRAW,lerInventarioValidadoWilddraw,lerForjaRegionalValidadaWilddraw,idLootWilddraw,itemDeLootWilddraw,fichaEquipamento,type ContextoLootWilddraw,type OrigemLootWilddraw,type InventarioWilddrawState,type AtributosEquipamento,type SlotEquipamento} from "./dadosInventarioWilddraw.ts";
import {niveisReforcosWilddraw,saldoDisponivelAposReforcosWilddraw,EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw.ts";
import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {novaPartidaSaldoWilddraw,type SaldoWilddraw} from "./saldoWilddraw.ts";
export {chaveAprimoramentosWilddraw,EVENTO_APRIMORAMENTOS_WILDDRAW,type ReciboAprimoramentoWilddraw} from "./ledgerAprimoramentosWilddraw.ts";
export const novaOperacaoAprimoramentoWilddraw=novaPartidaSaldoWilddraw;
type Leitura=Pick<Storage,"getItem">&Partial<Pick<Storage,"key"|"length">>;
type StorageAprimoramentos=Pick<Storage,"getItem"|"setItem">&Partial<Pick<Storage,"key"|"length">>;
type Ambiente={storage?:StorageAprimoramentos;lock?:LockEconomiaWilddraw};
export type PedidoAprimoramentoWilddraw={operacaoId:string;itemId:string;tipo:"encantar";encantoId:EncantoIdWilddraw;moeda?:"diamantes"}|{operacaoId:string;itemId:string;tipo:"encaixar";indice:number;gemaId:GemaIdWilddraw};
export type ResultadoAprimoramentoWilddraw={ok:true;status:"encantado"|"encaixado"|"duplicado";recibo:ReciboAprimoramentoWilddraw;saldo:SaldoWilddraw}|{ok:false;status:"invalido"|"conflito"|"saldo"|"estoque"|"falha"|"indeterminado";motivo:string};
export type ResultadoGemaSaqueWilddraw={ok:true;status:"recebida"|"cheio"|"duplicado"|"sem-gema";gemaId?:GemaIdWilddraw}|{ok:false;status:"invalido"|"falha"|"indeterminado";motivo:string};
const contaValida=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0;
function storagePadrao(){try{return globalThis.localStorage;}catch{return undefined;}}
const negar=(status:Extract<ResultadoAprimoramentoWilddraw,{ok:false}>["status"],motivo:string):ResultadoAprimoramentoWilddraw=>({ok:false,status,motivo});
function avisar(conta:number){try{if(typeof window!=="undefined")for(const evento of [EVENTO_APRIMORAMENTOS_WILDDRAW,EVENTO_INVENTARIO_WILDDRAW,EVENTO_REFORCOS_WILDDRAW])window.dispatchEvent(new CustomEvent(evento,{detail:conta}));}catch{/* confirmado */}}
function ler(conta:number,s:Leitura){
 const niveis=niveisReforcosWilddraw(conta,s);if(!niveis.ok)return niveis;
 const l=lerLedgerAprimoramentosWilddraw(conta,s,niveis.niveis);
 return l.ok?{...l,niveis:niveis.niveis}:l;
}
export function lerAprimoramentosDaContaWilddraw(conta?:number,s:StorageAprimoramentos|undefined=storagePadrao()){
 if(!contaValida(conta)||!s)return {ok:false as const,motivo:"Entre na conta para consultar os aprimoramentos."};
 const l=ler(conta,s),inv=lerInventarioValidadoWilddraw(conta,s);
 if(!l.ok||!inv)return {ok:false as const,motivo:!l.ok?l.motivo:"Inventário inválido."};
 const bonus=new Map<string,AtributosEquipamento>(),visuais=new Map<string,VisualAprimoramentoWilddraw>();
 for(const item of inv.itens){
  const f=fichaEquipamento(item.ficha)!;const nivel=l.niveis.get(item.id)??0,p=l.pecas.get(item.id);
  if(p)bonus.set(item.id,bonusDaPecaAprimoradaWilddraw(p));
  if(nivel>0)visuais.set(item.id,{nivel,...(p?.encanto?{encanto:p.encanto}:{}),gemas:Array.from({length:encaixesLiberadosWilddraw(f,nivel)},(_,i)=>p?.gemas[i]??null)});
 }
 return {ok:true as const,bonus,visuais,gemas:l.gemas};
}
/** Apenas estado cosmético verificado, por slot realmente equipado pela conta.
 * Nível/encanto/gemas não levam IDs de itens, recibos, conta ou bônus numéricos. */
export function aparenciaAprimoramentosWilddraw(conta?:number,estado?:InventarioWilddrawState,s:StorageAprimoramentos|undefined=storagePadrao()):VisualAprimoramentosWilddraw{
 const a=lerAprimoramentosDaContaWilddraw(conta,s),inv=lerInventarioValidadoWilddraw(conta,s),out:VisualAprimoramentosWilddraw={};
 if(!a.ok||!inv)return out;
 for(const [slot,id] of Object.entries(inv.equipados)){
  if(estado&&estado.equipados[slot as SlotEquipamento]!==id)continue;
  const v=a.visuais.get(id!);if(v)out[slot as SlotEquipamento]={nivel:v.nivel,...(v.encanto?{encanto:v.encanto}:{}),gemas:[...v.gemas]};
 }
 return out;
}
export const visualAprimoramentosWilddraw=aparenciaAprimoramentosWilddraw;
export function consultarAprimoramentosWilddraw(conta?:number,itemId?:string,s:StorageAprimoramentos|undefined=storagePadrao()){
 const l=contaValida(conta)&&s?ler(conta,s):null,inv=lerInventarioValidadoWilddraw(conta,s),carteira=saldoDisponivelAposReforcosWilddraw(conta,s);
 const ok=!!l?.ok&&!!inv&&carteira.ok,saldo=carteira.ok?carteira.saldo:{moedas:0,diamantes:0},gemas=l?.ok?l.gemas:gemasVaziasWilddraw();
 const item=inv?.itens.find(i=>i.id===itemId),ficha=item&&fichaEquipamento(item.ficha),nivel=item&&l?.ok?l.niveis.get(item.id)??0:0,p=item&&l?.ok?l.pecas.get(item.id):undefined;
 const comum=!ok?"Histórico ou conta indisponível.":!item||!ficha?"Selecione uma peça.":item.local!=="bolsa"?"Retire a peça para a mochila.":"";
 const encantos=ficha?ENCANTOS_WILDDRAW.map(encanto=>{
  const custo=custoEncantoWilddraw(ficha),motivo=comum||(nivel<1?"Requer reforço +1.":!encanto.tipos.includes(ficha.tipo)?"Encanto incompatível com esta peça.":p?.encanto===encanto.id?"Encanto já ativo.":"");
  return {encanto,custo,custoDiamantes:CUSTO_ENCANTO_CRISTALINO_WILDDRAW,podeEncantar:!motivo&&saldo.moedas>=custo,podeEncantarDiamantes:!motivo&&saldo.diamantes>=CUSTO_ENCANTO_CRISTALINO_WILDDRAW,motivo:motivo||(saldo.moedas<custo?"Moedas insuficientes.":""),motivoDiamantes:motivo||(saldo.diamantes<CUSTO_ENCANTO_CRISTALINO_WILDDRAW?"Diamantes insuficientes.":"")};
 }):[];
 const encaixes=ficha?Array.from({length:maxEncaixesWilddraw(ficha)},(_,indice)=>{
  const desbloqueado=indice<encaixesLiberadosWilddraw(ficha,nivel),gema=p?.gemas[indice],motivo=comum||(!desbloqueado?"Requer reforço +"+[2,4,5][indice]+".":!GEMAS_WILDDRAW.some(g=>g.id!==gema&&gemas[g.id]>0)?"Nenhuma gema disponível para este encaixe.":"");
  return {indice,desbloqueado,gema,podeEncaixar:!motivo,motivo};
 }):[];
 return {ok,motivo:!ok?l&&!l.ok?l.motivo:"Inventário ou carteira indisponível.":undefined,saldo,gemas,item,ficha,nivel,encanto:p?.encanto,encaixes,encantos,historico:l?.ok?l.ledger.operacoes:[],atributos:bonusDaPecaAprimoradaWilddraw(p)};
}
function confirmarAppend(conta:number,s:StorageAprimoramentos,niveis:ReadonlyMap<string,number>,l:Extract<LeituraAprimoramentosWilddraw,{ok:true}>,recibo:ReciboAprimoramentoWilddraw){
 const raw=JSON.stringify({v:1,operacoes:[...l.ledger.operacoes,recibo]});
 if(!lerLedgerAprimoramentosWilddraw(conta,s,niveis,raw).ok)return "falha" as const;
 try{s.setItem(chaveAprimoramentosWilddraw(conta),raw);}catch{
  const depois=lerLedgerAprimoramentosWilddraw(conta,s,niveis);if(!depois.ok)return "indeterminado" as const;
  if(!depois.ledger.operacoes.some(r=>r.id===recibo.id))return "falha" as const;
 }
 const confirmado=lerLedgerAprimoramentosWilddraw(conta,s,niveis);
 if(!confirmado.ok||!confirmado.ledger.operacoes.some(r=>r.id===recibo.id))return "indeterminado" as const;
 avisar(conta);return "confirmado" as const;
}
export async function executarAprimoramentoWilddraw(conta:number|undefined,p:PedidoAprimoramentoWilddraw,ambiente:Ambiente={}):Promise<ResultadoAprimoramentoWilddraw>{
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!contaValida(conta)||!s||!p||!idOperacaoAprimoramentoValido(p.operacaoId)||typeof p.itemId!=="string"||!(p.tipo==="encantar"&&encantoWilddraw(p.encantoId)&&moedaDiamanteValida(p.moeda)||p.tipo==="encaixar"&&gemaWilddraw(p.gemaId)&&Number.isInteger(p.indice)))return negar("invalido","Pedido inválido.");
 if(!lock)return negar("falha","Aprimoramentos indisponíveis sem proteção exclusiva da conta.");
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
  const l=ler(conta,s),inv=lerInventarioValidadoWilddraw(conta,s),carteira=saldoDisponivelAposReforcosWilddraw(conta,s);
  if(!l.ok||!inv||!carteira.ok)return negar("falha","Histórico ou carteira inválida. Nenhum recurso consumido.");
  const antigo=l.ledger.operacoes.find(r=>r.id===p.operacaoId);
  if(antigo){
   if(!(antigo.tipo==="encantar"&&p.tipo==="encantar"&&antigo.item.id===p.itemId&&antigo.encantoId===p.encantoId&&(antigo.diamantes!==undefined)===(p.moeda==="diamantes")||antigo.tipo==="encaixar"&&p.tipo==="encaixar"&&antigo.item.id===p.itemId&&antigo.gemaId===p.gemaId&&antigo.indice===p.indice))return negar("conflito","Identificador já utilizado em outro pedido.");
   return {ok:true,status:"duplicado",recibo:antigo,saldo:carteira.saldo};
  }
  if(l.ledger.operacoes.length>=MAX_OPERACOES_APRIMORAMENTO)return negar("falha","Limite seguro de histórico atingido.");
  const item=inv.itens.find(i=>i.id===p.itemId),ficha=item&&fichaEquipamento(item.ficha);
  if(!item||!ficha||item.local!=="bolsa")return negar("invalido","Peça indisponível na mochila.");
  const nivel=l.niveis.get(item.id)??0,peca=l.pecas.get(item.id);
  let recibo:ReciboAprimoramentoWilddraw,moedas=0,diamantes=0;
  if(p.tipo==="encantar"){
   const enc=encantoWilddraw(p.encantoId)!;if(p.moeda==="diamantes")diamantes=CUSTO_ENCANTO_CRISTALINO_WILDDRAW;else moedas=custoEncantoWilddraw(ficha);
   if(nivel<1||!enc.tipos.includes(ficha.tipo)||peca?.encanto===p.encantoId)return negar("invalido","Encanto incompatível, já ativo ou bloqueado pelo nível.");
   if(carteira.saldo.moedas<moedas||carteira.saldo.diamantes<diamantes)return negar("saldo",diamantes?"Diamantes insuficientes.":"Moedas insuficientes.");
   recibo={id:p.operacaoId,conta,tipo:"encantar",item:{...item},encantoId:p.encantoId,nivel,moedas,...(diamantes?{diamantes}:{})};
  }else{
   if(p.indice<0||p.indice>=encaixesLiberadosWilddraw(ficha,nivel)||peca?.gemas[p.indice]===p.gemaId)return negar("invalido","Encaixe bloqueado ou a mesma gema já está ativa.");
   if(l.gemas[p.gemaId]<1)return negar("estoque","Gema indisponível.");
   recibo={id:p.operacaoId,conta,tipo:"encaixar",item:{...item},gemaId:p.gemaId,indice:p.indice,nivel};
  }
  const confirmado=confirmarAppend(conta,s,l.niveis,l,recibo);
  if(confirmado!=="confirmado")return negar(confirmado,"Não foi possível confirmar. Reenvie o mesmo pedido.");
  return {ok:true,status:p.tipo==="encantar"?"encantado":"encaixado",recibo,saldo:{moedas:carteira.saldo.moedas-moedas,diamantes:carteira.saldo.diamantes-diamantes}};
 });}catch{return negar("falha","Não foi possível obter acesso exclusivo aos aprimoramentos.");}
}
/** Após coleta física já confirmada do baú de saque, tenta creditar sua gema
 * independente da moeda/dano. Falha segura deixa baú no motor para retry. */
export async function registrarGemaSaqueWilddraw(conta:number|undefined,origem:OrigemLootWilddraw,contexto:ContextoLootWilddraw,ambiente:Ambiente={}):Promise<ResultadoGemaSaqueWilddraw>{
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 const negarG=(status:Extract<ResultadoGemaSaqueWilddraw,{ok:false}>["status"],motivo:string):ResultadoGemaSaqueWilddraw=>({ok:false,status,motivo});
 if(!contaValida(conta)||!s||!itemDeLootWilddraw(origem)||!contexto.combateV3||!contexto.humano||contexto.ranqueado||contexto.evento||!["expedicao","sentinela"].includes(contexto.modo))return negarG("invalido","Saque de gema não autorizado.");
 const gemaId=gemaDoSaqueWilddraw(origem);if(!gemaId)return {ok:true,status:"sem-gema"};
 if(!lock)return negarG("falha","Gema pendente: proteção exclusiva indisponível.");
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
  const l=ler(conta,s),inv=lerInventarioValidadoWilddraw(conta,s);
  if(!l.ok||!inv)return negarG("falha","Gema pendente: histórico inválido.");
  const id=idGemaSaqueWilddraw(origem),anterior=l.ledger.operacoes.find(r=>r.id===id);
  if(anterior?.tipo==="saque"){
   const a=anterior.origem;if(a.partida!==origem.partida||a.vaga!==origem.vaga||a.capitulo!==origem.capitulo||a.evento!==origem.evento||a.bioma!==origem.bioma||a.fonte!==origem.fonte||anterior.gemaId!==gemaId)return negarG("invalido","Identificador de saque pertence a outra origem.");
   return {ok:true,status:"duplicado",gemaId};
  }
  const idLoot=idLootWilddraw(origem),forja=lerForjaRegionalValidadaWilddraw(conta,s);
  const origemGuardada=inv.itens.find(i=>i.id===idLoot)?.origem??(forja.ok?forja.desmontados.get(idLoot)?.item.origem:undefined);
  if(!origemGuardada||!forja.ok||origemGuardada.partida!==origem.partida||origemGuardada.vaga!==origem.vaga||origemGuardada.capitulo!==origem.capitulo||origemGuardada.evento!==origem.evento||origemGuardada.bioma!==origem.bioma||origemGuardada.fonte!==origem.fonte)return negarG("invalido","A gema requer recibo de saque idêntico já coletado.");
  if(l.ledger.operacoes.length>=MAX_OPERACOES_APRIMORAMENTO)return negarG("falha","Limite seguro do diário de gemas atingido.");
  const quantidade=l.gemas[gemaId]<MAX_GEMA_WILDDRAW?1:0,recibo:ReciboGemaWilddraw={id,conta,tipo:"saque",origem:{...origem},gemaId,quantidade};
  const confirmado=confirmarAppend(conta,s,l.niveis,l,recibo);
  if(confirmado!=="confirmado")return negarG(confirmado,"Gema pendente: não foi possível confirmar.");
  return {ok:true,status:quantidade?"recebida":"cheio",gemaId};
 });}catch{return negarG("falha","Gema pendente: acesso exclusivo indisponível.");}
}
