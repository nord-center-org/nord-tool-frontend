import {criarCotadorWilddraw,cotarWilddraw,mesmaCotacaoWilddraw,type CotacaoWilddraw} from "./cotacoesWilddraw.ts";
import {produtoCristalinoWilddraw} from "./catalogoCristalinoWilddraw.ts";
import {edicaoBazarCristalinoWilddraw,TODAS_OFERTAS_LOJA_WILDDRAW,ofertaLojaWilddraw,ofertaAtivaLojaWilddraw,ofertasEventoLojaWilddraw,ofertaEventoLojaWilddraw,chaveEstoqueLojaWilddraw,periodoLojaWilddraw,periodoLojaValido,MATERIAIS_ARCO_WILDDRAW,type MaterialLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {chaveLojaWilddraw,lerLedgerLojaWilddraw,idItemLojaWilddraw,idOperacaoLojaValido,interpretarLedgerLojaWilddraw,MAX_OPERACOES_LOJA_WILDDRAW,EVENTO_LOJA_WILDDRAW,type ReciboLojaWilddraw} from "./ledgerLojaWilddraw.ts";
import {lerInventarioValidadoWilddraw,lerForjaRegionalValidadaWilddraw,CAPACIDADE_INVENTARIO,EVENTO_INVENTARIO_WILDDRAW} from "./dadosInventarioWilddraw.ts";
import {chaveReforcosWilddraw,saldoDisponivelAposReforcosWilddraw,EVENTO_REFORCOS_WILDDRAW,type LockReforcoWilddraw} from "./reforcosWilddraw.ts";
import {novaPartidaSaldoWilddraw,type SaldoWilddraw} from "./saldoWilddraw.ts";
import {mercadoresWilddraw} from "./mercadoresWilddraw.ts";
type StorageLoja=Pick<Storage,"getItem"|"setItem"|"length"|"key">;
type Ambiente={storage?:StorageLoja;lock?:LockReforcoWilddraw;agora?:()=>Date};
const contaValida=(id:unknown):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const storagePadrao=():StorageLoja|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
function lockPadrao():LockReforcoWilddraw|undefined{
  try{const locks=globalThis.navigator?.locks;return locks?(chave,fn)=>locks.request(chave,{mode:"exclusive"},()=>fn()):undefined;}catch{return undefined;}
}
export const novaOperacaoLojaWilddraw=novaPartidaSaldoWilddraw;
export type PedidoLojaWilddraw={operacaoId:string;tipo:"compra"|"forja";produto:string;dia:string;evento?:string;cotacao?:CotacaoWilddraw};
type Negado={ok:false;status:"invalido"|"conflito"|"saldo"|"cheio"|"estoque"|"falha"|"indeterminado";motivo:string};
export type ResultadoLojaWilddraw={ok:true;status:"comprado"|"fabricado"|"duplicado";recibo:ReciboLojaWilddraw;saldo:SaldoWilddraw;pendente:boolean}|Negado;
const negar=(status:Negado["status"],motivo:string):Negado=>({ok:false,status,motivo});
const espaco=(i:NonNullable<ReturnType<typeof lerInventarioValidadoWilddraw>>)=>i.itens.length<CAPACIDADE_INVENTARIO.bolsa+CAPACIDADE_INVENTARIO.deposito;

export function consultarLojaWilddraw(conta?:number,agora=new Date(),s=storagePadrao()){
  const dia=periodoLojaWilddraw(agora),carteira=saldoDisponivelAposReforcosWilddraw(conta,s);
  const l=contaValida(conta)&&s?lerLedgerLojaWilddraw(conta,s):null;
  const inventario=lerInventarioValidadoWilddraw(conta,s);
  const forja=contaValida(conta)&&s?lerForjaRegionalValidadaWilddraw(conta,s):null;
  const pendentes=l?.ok&&inventario?l.equipamentos.filter(r=>!(forja?.ok&&forja.desmontados.has(idItemLojaWilddraw(r)))&&!inventario.itens.some(i=>i.id===idItemLojaWilddraw(r))).length:0;
  const mercadores=mercadoresWilddraw(conta,s),cotar=criarCotadorWilddraw(conta,agora,s);
  const todos=TODAS_OFERTAS_LOJA_WILDDRAW.map(o=>{
    const acesso="bioma" in o?mercadores.find(m=>m.bioma===o.bioma):undefined,ativa=ofertaAtivaLojaWilddraw(o,dia);
    return {oferta:o,cotacao:cotar(o.id,"moedas"),ativa,restante:ativa?(l?.ok?Math.max(0,o.estoque-(l.vendidos.get(dia+":"+o.id)??0)):o.estoque):0,
      liberada:!("bioma" in o)||!!acesso?.liberado,motivo:!ativa?"Fora da rotação de hoje.":acesso?.motivo};
  });
  const ofertas=todos.filter(o=>o.ativa);
  const eventos=ofertasEventoLojaWilddraw(dia).map(o=>({...o,oferta:ofertaLojaWilddraw(o.produto)!,cotacao:cotar(o.produto,"moedas",o.edicao),restante:Math.max(0,o.estoque-(l?.ok?l.vendidos.get(chaveEstoqueLojaWilddraw(dia,o.produto,o.edicao))??0:0))}));
  return {dia,carteira,ofertas,todos,mercadores,eventos,materiais:l?.ok?l.materiais:{"madeira-freixo":0,"fio-linho":0},pendentes,
    inventario,ok:!!l?.ok&&!!inventario&&carteira.ok};
}
export async function executarLojaWilddraw(conta:number|undefined,p:PedidoLojaWilddraw,ambiente:Ambiente={}):Promise<ResultadoLojaWilddraw>{
  const s=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockPadrao(),agora=ambiente.agora??(()=>new Date());
  if(!contaValida(conta)||!s||!p||!idOperacaoLojaValido(p.operacaoId)||!periodoLojaValido(p.dia)||!["compra","forja"].includes(p.tipo)||typeof p.produto!=="string"||(p.evento!==undefined&&(typeof p.evento!=="string"||!p.evento||p.tipo!=="compra")))return negar("invalido","Pedido de mercador inválido.");
  if(!lock)return negar("falha","Compra protegida indisponível neste navegador. Nenhuma moeda será debitada.");
  const chave=chaveLojaWilddraw(conta);
  try{return await lock(chaveReforcosWilddraw(conta),()=>{
    const l=lerLedgerLojaWilddraw(conta,s),saldo=saldoDisponivelAposReforcosWilddraw(conta,s);
    if(!l.ok)return negar("falha",l.motivo);
    if(!saldo.ok)return negar("falha",saldo.motivo);
    const anterior=l.ledger.operacoes.find(v=>v.id===p.operacaoId);
    if(anterior){
      if(anterior.tipo!==p.tipo||anterior.produto!==p.produto||anterior.dia!==p.dia||anterior.evento!==p.evento||(anterior.cotacao&&p.cotacao&&!mesmaCotacaoWilddraw(p.cotacao,anterior.cotacao)))return negar("conflito","Identificador já utilizado em outro pedido.");
      const inv=lerInventarioValidadoWilddraw(conta,s),forja=lerForjaRegionalValidadaWilddraw(conta,s);
      return {ok:true,status:"duplicado",recibo:anterior,saldo:saldo.saldo,pendente:(anterior.tipo==="forja"||ofertaLojaWilddraw(anterior.produto)?.tipo==="equipamento")&&!(forja.ok&&forja.desmontados.has(idItemLojaWilddraw(anterior)))&&!inv?.itens.some(i=>i.id===idItemLojaWilddraw(anterior))};
    }
    const instante=agora();if(periodoLojaWilddraw(instante)!==p.dia)return negar("conflito","As ofertas viraram. Atualize o balcão antes de comprar.");
    if(l.ledger.operacoes.length>=MAX_OPERACOES_LOJA_WILDDRAW)return negar("falha","Limite seguro de histórico atingido.");
    const inv=lerInventarioValidadoWilddraw(conta,s);if(!inv)return negar("falha","Inventário inválido; compra bloqueada.");
    let moedas=0,diamantes=0,cotacao:CotacaoWilddraw|undefined;
    if(p.tipo==="compra"){
      const o=ofertaLojaWilddraw(p.produto);
      if(!o||!ofertaAtivaLojaWilddraw(o,p.dia)||("bioma" in o&&!mercadoresWilddraw(conta,s).find(m=>m.bioma===o.bioma)?.liberado))return negar("invalido","Oferta indisponível ou confiança do mercador ainda não conquistada.");
      const cristal=produtoCristalinoWilddraw(p.produto);
      if(cristal){
       if((cristal.calendario?p.evento!==edicaoBazarCristalinoWilddraw(p.dia)||!p.evento:p.evento!==undefined))return negar("invalido","Oferta cristalina indisponível nesta edição.");
       if(cristal.tipo==="cosmetico"&&l.ledger.operacoes.some(r=>r.produto===p.produto))return negar("conflito","Cosmético já adquirido.");
      }
      const evento=p.evento&&!cristal?ofertaEventoLojaWilddraw(p.dia,p.evento,p.produto):undefined;
      if(p.evento&&!evento&&!cristal)return negar("invalido","Oferta de evento indisponível nesta edição ou data.");
      if((l.vendidos.get(chaveEstoqueLojaWilddraw(p.dia,p.produto,p.evento))??0)>=(evento?.estoque??o.estoque))return negar("estoque","Estoque esgotado até a próxima renovação.");
      cotacao=cotarWilddraw(conta,p.produto,cristal?"diamantes":"moedas",instante,s,p.evento);
      if(!cotacao||p.cotacao!==undefined&&!mesmaCotacaoWilddraw(p.cotacao,cotacao))return negar("conflito","Cotação alterada. Atualize o balcão.");
      if(cristal)diamantes=cotacao.final;else moedas=cotacao.final;
      if(o.tipo==="equipamento"&&!espaco(inv))return negar("cheio","Mochila e depósito cheios.");
      if(o.tipo==="material"&&l.materiais[o.id as MaterialLojaWilddraw]>=99)return negar("cheio","Limite de 99 unidades deste material.");
    }else{
      if(p.produto!=="arco-freixo"||p.cotacao!==undefined)return negar("invalido","Receita desconhecida.");
      if(Object.entries(MATERIAIS_ARCO_WILDDRAW).some(([m,q])=>l.materiais[m as MaterialLojaWilddraw]<q))return negar("estoque","Faltam materiais para o arco.");
      if(!espaco(inv))return negar("cheio","Mochila e depósito cheios.");
    }
    if(saldo.saldo.moedas<moedas||saldo.saldo.diamantes<diamantes)return negar("saldo",diamantes?"Diamantes insuficientes.":"Moedas insuficientes.");
    const recibo:ReciboLojaWilddraw={id:p.operacaoId,tipo:p.tipo,produto:p.produto,dia:p.dia,moedas,...(diamantes?{diamantes}:{}),...(cotacao?{cotacao,conta}:{}),...(p.evento?{evento:p.evento}:{})};
    const novo=JSON.stringify({v:1,operacoes:[...l.ledger.operacoes,recibo]});
    if(!interpretarLedgerLojaWilddraw(novo,conta).ok)return negar("falha","Não foi possível validar o recibo.");
    try{s.setItem(chave,novo);}catch{
      const depois=lerLedgerLojaWilddraw(conta,s);
      if(!depois.ok)return negar("indeterminado","Não foi possível confirmar. Repita o mesmo pedido.");
      if(!depois.ledger.operacoes.some(r=>r.id===p.operacaoId))return negar("falha","Nenhuma compra confirmada.");
    }
    const confirmado=lerLedgerLojaWilddraw(conta,s);
    if(!confirmado.ok||!confirmado.ledger.operacoes.some(r=>r.id===p.operacaoId))return negar("indeterminado","Repita o mesmo pedido para confirmar.");
    const recebido=lerInventarioValidadoWilddraw(conta,s),item=p.tipo==="forja"||ofertaLojaWilddraw(p.produto)?.tipo==="equipamento";
    try{if(typeof window!=="undefined")for(const evento of [EVENTO_LOJA_WILDDRAW,EVENTO_INVENTARIO_WILDDRAW,EVENTO_REFORCOS_WILDDRAW])window.dispatchEvent(new CustomEvent(evento,{detail:conta}));}catch{/* ledger confirmado */}
    return {ok:true,status:p.tipo==="forja"?"fabricado":"comprado",recibo,saldo:{moedas:saldo.saldo.moedas-moedas,diamantes:saldo.saldo.diamantes-diamantes},pendente:!!item&&!recebido?.itens.some(i=>i.id===idItemLojaWilddraw(recibo))};
  });}catch{return negar("falha","Não foi possível obter acesso exclusivo à carteira.");}
}
