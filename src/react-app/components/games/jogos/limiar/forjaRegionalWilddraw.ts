import {criarCotadorWilddraw,mesmaCotacaoWilddraw,type CotacaoWilddraw} from "./cotacoesWilddraw.ts";
import {periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {saldoDisponivelAposReforcosWilddraw,EVENTO_REFORCOS_WILDDRAW} from "./reforcosWilddraw.ts";
import {MATERIAIS_FORJA_REGIONAIS_WILDDRAW,RECEITAS_FORJA_REGIONAIS_WILDDRAW,MAX_MATERIAL_FORJA_REGIONAL,materialDeDesmontagemWilddraw,receitaForjaRegionalWilddraw,type MaterialForjaRegionalWilddraw} from "./catalogoForjaRegionalWilddraw.ts";
import {chaveForjaRegionalWilddraw,EVENTO_FORJA_REGIONAL_WILDDRAW,MAX_OPERACOES_FORJA_REGIONAL,idItemForjaRegionalWilddraw,operacaoForjaValida,ofertaMaterialRegionalWilddraw,materiaisForjaVaziosWilddraw,type ReciboForjaRegionalWilddraw,type MateriaisForjaRegionalWilddraw} from "./ledgerForjaRegionalWilddraw.ts";
import {CAPACIDADE_INVENTARIO,EVENTO_INVENTARIO_WILDDRAW,fichaEquipamento,lerInventarioValidadoWilddraw,lerForjaRegionalValidadaWilddraw,type ItemInventario,type InventarioWilddrawState} from "./dadosInventarioWilddraw.ts";
import {mercadoresWilddraw} from "./mercadoresWilddraw.ts";
import {chaveEconomiaWilddraw,lockEconomiaPadraoWilddraw,type LockEconomiaWilddraw} from "./lockEconomiaWilddraw.ts";
import {novaPartidaSaldoWilddraw} from "./saldoWilddraw.ts";
export {chaveForjaRegionalWilddraw,EVENTO_FORJA_REGIONAL_WILDDRAW,type ReciboForjaRegionalWilddraw} from "./ledgerForjaRegionalWilddraw.ts";
export const novaOperacaoForjaRegionalWilddraw=novaPartidaSaldoWilddraw;
type StorageForja=Pick<Storage,"getItem"|"setItem">;
type AmbienteForja={storage?:StorageForja;lock?:LockEconomiaWilddraw;agora?:Date};
export type PedidoForjaRegionalWilddraw={operacaoId:string;tipo:"fabricar";receitaId:string}|{operacaoId:string;tipo:"desmontar";itemId:string}|{operacaoId:string;tipo:"comprar-material";material:MaterialForjaRegionalWilddraw;moeda?:"diamantes";cotacao?:CotacaoWilddraw};
export type ResultadoForjaRegionalWilddraw={ok:true;status:"fabricado"|"desmontado"|"comprado"|"duplicado";recibo:ReciboForjaRegionalWilddraw;pendente:boolean}|{ok:false;status:"invalido"|"conflito"|"estoque"|"saldo"|"cheio"|"falha"|"indeterminado";motivo:string};
const negar=(status:Extract<ResultadoForjaRegionalWilddraw,{ok:false}>["status"],motivo:string):ResultadoForjaRegionalWilddraw=>({ok:false,status,motivo});
const contaValida=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>0;
function storagePadrao(){try{return globalThis.localStorage;}catch{return undefined;}}
const espaco=(i:InventarioWilddrawState)=>i.itens.length<CAPACIDADE_INVENTARIO.bolsa+CAPACIDADE_INVENTARIO.deposito;
function avaliarDesmontagem(i:ItemInventario,inv:InventarioWilddrawState,materiais:MateriaisForjaRegionalWilddraw){
 const ficha=fichaEquipamento(i.ficha)!,saque=materialDeDesmontagemWilddraw(ficha);
 const motivo=i.id.startsWith("inicio:")?"O kit inicial não pode ser desmontado.":i.favorito?"Retire dos favoritos antes de desmontar.":Object.values(inv.equipados).includes(i.id)?"Desequipe a peça antes de desmontar.":!saque?"Companheiro permanente, peça rara, épica ou exclusiva de chefe protegida.":materiais[saque.material]+saque.quantidade>MAX_MATERIAL_FORJA_REGIONAL?"Limite deste material atingido.":"";
 return {item:i,ficha,material:saque?.material,quantidade:saque?.quantidade??0,podeDesmontar:!motivo,motivo};
}
export function consultarForjaRegionalWilddraw(conta?:number,s:StorageForja|undefined=storagePadrao(),agora=new Date()){
 const leitura=contaValida(conta)&&s?lerForjaRegionalValidadaWilddraw(conta,s):null,inv=lerInventarioValidadoWilddraw(conta,s);
 const ok=!!leitura?.ok&&!!inv,materiais=leitura?.ok?leitura.materiais:materiaisForjaVaziosWilddraw(),acessos=mercadoresWilddraw(conta,s);
 const receitas=RECEITAS_FORJA_REGIONAIS_WILDDRAW.map(receita=>{
  const acesso=acessos.find(a=>a.bioma===receita.bioma),liberada=!!acesso?.liberado;
  const falta=Object.entries(receita.materiais).some(([m,q])=>materiais[m as MaterialForjaRegionalWilddraw]<q);
  const motivo=!ok?"Entre na conta ou verifique o histórico da forja.":!liberada?acesso?.motivo??"Descubra a região.":falta?"Faltam materiais desta receita.":!inv||!espaco(inv)?"Mochila e depósito cheios.":"";
  return {receita,liberada,podeFabricar:!motivo,motivo};
 });
 const carteira=saldoDisponivelAposReforcosWilddraw(conta,s),saldo=carteira.ok?carteira.saldo:{moedas:0,diamantes:0},dia=periodoLojaWilddraw(agora);
 const cotar=criarCotadorWilddraw(conta,agora,s),recursos=MATERIAIS_FORJA_REGIONAIS_WILDDRAW.map(material=>{
   const base=ofertaMaterialRegionalWilddraw(material)!,cotacao=cotar(material,"moedas"),cotacaoDiamantes=cotar(material,"diamantes"),o={...base,preco:cotacao?.final??base.preco,precoDiamantes:cotacaoDiamantes?.final??base.precoDiamantes},acesso=acessos.find(a=>"fragmento:"+a.bioma===material),quantidade=materiais[material];
   const disponiveis=o.estoque-(leitura?.ok?leitura.compras.get(dia+":"+material)??0:0);
   const motivo=!ok||!carteira.ok?"Histórico indisponível.":material!=="sucata-comum"&&!acesso?.liberado?acesso?.motivo??"Descubra a região.":material==="sucata-comum"&&!acessos.some(a=>a.liberado)?"Ganhe confiança de um mercador.":quantidade>=MAX_MATERIAL_FORJA_REGIONAL?"Limite de material atingido.":disponiveis<=0?"Estoque diário esgotado.":"";
   return {material,...o,cotacao,cotacaoDiamantes,quantidade,disponiveis,podeComprar:!motivo&&saldo.moedas>=o.preco,podeComprarDiamantes:!motivo&&saldo.diamantes>=o.precoDiamantes,motivo:motivo||(saldo.moedas<o.preco?"Moedas insuficientes.":""),motivoDiamantes:motivo||(saldo.diamantes<o.precoDiamantes?"Diamantes insuficientes.":"")};
 });
 return {ok,saldo,recursos,motivo:!ok?leitura&&!leitura.ok?leitura.motivo:"Inventário indisponível.":undefined,materiais,receitas,desmontaveis:inv?inv.itens.map(i=>avaliarDesmontagem(i,inv,materiais)):[],historico:leitura?.ok?leitura.ledger.operacoes:[],pendentes:leitura?.ok&&inv?[...leitura.fabricados.keys()].filter(k=>!leitura.desmontados.has(k)&&!inv.itens.some(i=>i.id===k)).length:0};
}
export async function executarForjaRegionalWilddraw(conta:number|undefined,p:PedidoForjaRegionalWilddraw,ambiente:AmbienteForja={}):Promise<ResultadoForjaRegionalWilddraw>{
 const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockEconomiaPadraoWilddraw();
 if(!contaValida(conta)||!s||!p||!operacaoForjaValida(p.operacaoId)||!(p.tipo==="fabricar"&&typeof p.receitaId==="string"||p.tipo==="desmontar"&&typeof p.itemId==="string"||p.tipo==="comprar-material"&&!!ofertaMaterialRegionalWilddraw(p.material)&&(p.moeda===undefined||p.moeda==="diamantes")))return negar("invalido","Pedido de forja inválido.");
 if(!lock)return negar("falha","Forja indisponível sem proteção exclusiva da conta.");
 const chave=chaveForjaRegionalWilddraw(conta);
 try{return await lock(chaveEconomiaWilddraw(conta),()=>{
   const leitura=lerForjaRegionalValidadaWilddraw(conta,s),inv=lerInventarioValidadoWilddraw(conta,s);
   if(!leitura.ok||!inv)return negar("falha","Histórico ou inventário inválido. Nenhum material foi consumido.");
   const antigo=leitura.ledger.operacoes.find(r=>r.id===p.operacaoId);
   if(antigo){
     if(!(antigo.tipo==="fabricar"&&p.tipo==="fabricar"&&antigo.receitaId===p.receitaId||antigo.tipo==="desmontar"&&p.tipo==="desmontar"&&antigo.item.id===p.itemId||antigo.tipo==="comprar-material"&&p.tipo==="comprar-material"&&antigo.material===p.material&&(antigo.diamantes!==undefined)===(p.moeda==="diamantes")&&(!antigo.cotacao||!p.cotacao||mesmaCotacaoWilddraw(p.cotacao,antigo.cotacao))))return negar("conflito","Identificador já utilizado em outra operação.");
     return {ok:true,status:"duplicado",recibo:antigo,pendente:antigo.tipo==="fabricar"&&!leitura.desmontados.has(idItemForjaRegionalWilddraw(antigo))&&!inv.itens.some(i=>i.id===idItemForjaRegionalWilddraw(antigo))};
   }
   if(leitura.ledger.operacoes.length>=MAX_OPERACOES_FORJA_REGIONAL)return negar("falha","Limite seguro do histórico atingido.");
   let recibo:ReciboForjaRegionalWilddraw;
   if(p.tipo==="desmontar"){
     const item=inv.itens.find(i=>i.id===p.itemId);if(!item)return negar("invalido","A peça não está disponível para desmontagem.");
     const a=avaliarDesmontagem(item,inv,leitura.materiais);
     if(!a.podeDesmontar)return negar("invalido",a.motivo);
     recibo={id:p.operacaoId,conta,tipo:"desmontar",item:{...item}};
   }else if(p.tipo==="comprar-material"){
     const agora=ambiente.agora??new Date(),consulta=consultarForjaRegionalWilddraw(conta,s,agora),r=consulta.recursos.find(x=>x.material===p.material);
     const cotacao=p.moeda==="diamantes"?r?.cotacaoDiamantes:r?.cotacao;
     if(!cotacao||p.cotacao!==undefined&&!mesmaCotacaoWilddraw(p.cotacao,cotacao))return negar("conflito","Cotação alterada. Atualize o balcão.");
     if(!r||(p.moeda==="diamantes"?!r.podeComprarDiamantes:!r.podeComprar))return negar(r&&(p.moeda==="diamantes"?consulta.saldo.diamantes<r.precoDiamantes:consulta.saldo.moedas<r.preco)?"saldo":r&&r.disponiveis<=0?"estoque":"invalido",(p.moeda==="diamantes"?r?.motivoDiamantes:r?.motivo)??"Material indisponível.");
     recibo={id:p.operacaoId,conta,tipo:"comprar-material",material:p.material,dia:periodoLojaWilddraw(agora),cotacao,...(p.moeda==="diamantes"?{diamantes:r.precoDiamantes}:{})};
   }else{
     const receita=receitaForjaRegionalWilddraw(p.receitaId);if(!receita)return negar("invalido","Receita desconhecida.");
     if(!mercadoresWilddraw(conta,s).find(a=>a.bioma===receita.bioma)?.liberado)return negar("invalido","A forja regional ainda está bloqueada.");
     if(!espaco(inv))return negar("cheio","Mochila e depósito cheios.");
     if(Object.entries(receita.materiais).some(([m,q])=>leitura.materiais[m as MaterialForjaRegionalWilddraw]<q))return negar("estoque","Materiais insuficientes.");
     recibo={id:p.operacaoId,conta,tipo:"fabricar",receitaId:p.receitaId};
   }
   const raw=JSON.stringify({v:1,operacoes:[...leitura.ledger.operacoes,recibo]});
   if(!lerForjaRegionalValidadaWilddraw(conta,s,raw).ok)return negar("falha","Não foi possível validar o recibo.");
   try{s.setItem(chave,raw);}catch{
     const depois=lerForjaRegionalValidadaWilddraw(conta,s);
     if(!depois.ok)return negar("indeterminado","Não foi possível confirmar. Reenvie o mesmo pedido.");
     if(!depois.ledger.operacoes.some(r=>r.id===p.operacaoId))return negar("falha","Nenhuma alteração confirmada.");
   }
   const confirmado=lerForjaRegionalValidadaWilddraw(conta,s);
   if(!confirmado.ok||!confirmado.ledger.operacoes.some(r=>r.id===p.operacaoId))return negar("indeterminado","Reenvie o mesmo pedido para confirmar.");
   const recebido=lerInventarioValidadoWilddraw(conta,s);
   try{if(typeof window!=="undefined")for(const evento of [EVENTO_FORJA_REGIONAL_WILDDRAW,EVENTO_INVENTARIO_WILDDRAW,...(recibo.tipo==="comprar-material"?[EVENTO_REFORCOS_WILDDRAW]:[])])window.dispatchEvent(new CustomEvent(evento,{detail:conta}));}catch{/* ledger confirmado */}
   return {ok:true,status:recibo.tipo==="fabricar"?"fabricado":recibo.tipo==="comprar-material"?"comprado":"desmontado",recibo,pendente:recibo.tipo==="fabricar"&&!recebido?.itens.some(i=>i.id===idItemForjaRegionalWilddraw(recibo))};
 });}catch{return negar("falha","Não foi possível obter acesso exclusivo à forja.");}
}
