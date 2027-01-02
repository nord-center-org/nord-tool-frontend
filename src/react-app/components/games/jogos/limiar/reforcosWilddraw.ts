import {custoReforcoCristalinoWilddraw,moedaDiamanteValida} from "./catalogoCristalinoWilddraw.ts";
import {lerRegistroRedistribuicaoWilddraw} from "./evolucaoPermanenteWilddraw.ts";
import {lerLedgerFamiliaresPermanentesWilddraw,idItemFamiliarWilddraw} from "./ledgerFamiliaresPermanentesWilddraw.ts";
import {lerLedgerAprimoramentosWilddraw} from "./ledgerAprimoramentosWilddraw.ts";
import {lerRecompensasWilddraw,idRecompensaWilddraw,fichaRecompensaWilddraw} from "./recompensasCapituloWilddraw.ts";
import {fichaDoReciboForjaWilddraw} from "./ledgerForjaRegionalWilddraw.ts";
import {lerLedgerLojaWilddraw} from "./ledgerLojaWilddraw.ts";
import {ATRIBUTOS_EQUIPAMENTO,fichaEquipamento,lerInventarioValidadoWilddraw,lerForjaRegionalValidadaWilddraw,interpretarInventarioWilddraw, type AtributosEquipamento,type FichaEquipamento,type InventarioWilddrawState,type ItemInventario} from "./dadosInventarioWilddraw.ts";
import {saldoWilddraw,novaPartidaSaldoWilddraw,type SaldoWilddraw} from "./saldoWilddraw.ts";

export const NIVEL_MAXIMO_REFORCO_WILDDRAW=5;
export const EVENTO_REFORCOS_WILDDRAW="nord:wilddraw:reforcos:alterados";
export const chaveReforcosWilddraw=(id:number)=>"nord:wilddraw:reforcos:v1:"+id;
const contaValida=(id:unknown):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const operacaoValida=(id:unknown):id is string=>typeof id==="string"&&/^[0-9a-f]{32}$/.test(id);
export const novaOperacaoReforcoWilddraw=novaPartidaSaldoWilddraw;
export type OperacaoReforcoWilddraw={id:string;itemId:string;ficha:string;de:number;para:number;moedas:number;diamantes?:number;conta?:number};
type RegistroReforcosWilddraw={v:1;operacoes:OperacaoReforcoWilddraw[]};
type Armazenamento=Pick<Storage,"getItem"|"setItem"|"key"|"length">;
type Consulta=Pick<Armazenamento,"getItem">&Partial<Pick<Armazenamento,"key"|"length">>;
/** O lock deve serializar todos os consumidores deste ledger, em todas as abas da mesma origem. */
export type LockReforcoWilddraw=<T>(chave:string,fn:()=>T|Promise<T>)=>Promise<T>;
type AmbienteReforcoWilddraw={storage?:Armazenamento;lock?:LockReforcoWilddraw};
const niveisCustos=[80,140,230,360,540] as const;
const multiplicador={comum:1,incomum:1.25,rara:1.6,epica:2} as const;
const nivelValido=(n:unknown):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<=NIVEL_MAXIMO_REFORCO_WILDDRAW;
export function custoReforcoWilddraw(ficha:FichaEquipamento,nivel:number):number|undefined{
  if(!nivelValido(nivel)||nivel===NIVEL_MAXIMO_REFORCO_WILDDRAW)return undefined;
  return Math.ceil(niveisCustos[nivel]*multiplicador[ficha.raridade??"comum"]);
}
export function custoReforcoDiamantesWilddraw(ficha:FichaEquipamento,nivel:number):number|undefined{return custoReforcoWilddraw(ficha,nivel)===undefined?undefined:custoReforcoCristalinoWilddraw(nivel);}
/** Cada nível beneficia só atributos que a peça já possuía. Limites globais de combate continuam no módulo de snapshots. */
const limiteAtributo={vida:40,dano:35,velocidade:18,critico:12,esquiva:12,defesa:25,resistencia:18,familiar:30} satisfies Record<keyof AtributosEquipamento,number>;
export function atributosReforcadosWilddraw(ficha:FichaEquipamento,nivel:number):AtributosEquipamento{
  const n=nivelValido(nivel)?nivel:0,atributos:AtributosEquipamento={};
  for(const [k] of ATRIBUTOS_EQUIPAMENTO){
    const base=ficha.atributos[k];
    if(typeof base!=="number"||!Number.isFinite(base)||base<=0)continue;
    // Ganho pequeno e visível a cada nível, proporcional aos atributos maiores.
    const passo=Math.max(1,Math.ceil(base*.15));
    atributos[k]=Math.min(limiteAtributo[k],base+passo*n);
  }
  return atributos;
}
const vazio=():RegistroReforcosWilddraw=>({v:1,operacoes:[]});
type Leitura={ok:true;registro:RegistroReforcosWilddraw;niveis:Map<string,number>;despesa:number;despesaDiamantes:number}|{ok:false;motivo:string};
const identidadeItem=(id:unknown,ficha:unknown)=>{
  if(typeof id!=="string"||typeof ficha!=="string"||!fichaEquipamento(ficha))return false;
  return id==="inicio:"+ficha||id==="companheiro:"+ficha||/^recompensa:capitulo:[1-9][0-9]*$/.test(id)||/^forja-regional:[0-9a-f]{32}$/.test(id)||/^loja:[0-9a-f]{32}$/.test(id)||/^loot:[0-9a-f]{32}:[0-7]:[1-9][0-9]*:[0-9]+$/.test(id);
};
/** Não confunde registro ilegível com zero gastos; falha fechada para evitar duplicar poder/saldo. */
function interpretarRegistro(raw:string|null,conta:number):Leitura{
  const negar=():Leitura=>({ok:false,motivo:"Histórico de reforços inválido; compras bloqueadas para proteger suas moedas."});
  let obj:unknown;
  try{obj=raw===null?vazio():JSON.parse(raw);}catch{return negar();}
  if(!obj||typeof obj!=="object"||Array.isArray(obj))return negar();
  const o=obj as Partial<RegistroReforcosWilddraw>;
  if(o.v!==1||!Array.isArray(o.operacoes)||o.operacoes.length>2400)return negar();
  const niveis=new Map<string,number>(),fichas=new Map<string,string>(),ids=new Set<string>(),operacoes:OperacaoReforcoWilddraw[]=[];
  let despesa=0,despesaDiamantes=0;
  for(const v of o.operacoes){
    if(!v||!operacaoValida(v.id)||ids.has(v.id)||!identidadeItem(v.itemId,v.ficha)||!nivelValido(v.de)||!nivelValido(v.para)||v.para!==v.de+1||v.de!==(niveis.get(v.itemId)??0))return negar();
    if(fichas.has(v.itemId)&&fichas.get(v.itemId)!==v.ficha)return negar();
    if(v.diamantes===undefined?v.conta!==undefined||v.moedas!==custoReforcoWilddraw(fichaEquipamento(v.ficha)!,v.de):v.conta!==conta||v.moedas!==0||v.diamantes!==custoReforcoDiamantesWilddraw(fichaEquipamento(v.ficha)!,v.de))return negar();
    ids.add(v.id);niveis.set(v.itemId,v.para);fichas.set(v.itemId,v.ficha);
    despesa+=v.moedas;despesaDiamantes+=v.diamantes??0;if(!Number.isSafeInteger(despesa))return negar();
    operacoes.push({...v});
  }
  return {ok:true,registro:{v:1,operacoes},niveis,despesa,despesaDiamantes};
}
function lerRegistro(id:number,storage:Consulta):Leitura{
  try{
    const leitura=interpretarRegistro(storage.getItem(chaveReforcosWilddraw(id)),id);if(!leitura.ok)return leitura;
    // Novas origens sempre precisam do recibo real da conta, inclusive quando
    // a peça foi desmontada. O gasto antigo nunca é restituído.
    const recompensas=leitura.registro.operacoes.some(op=>op.itemId.startsWith("recompensa:"))?lerRecompensasWilddraw(id,storage):null,forja=leitura.registro.operacoes.some(op=>op.itemId.startsWith("forja-regional:"))?lerForjaRegionalValidadaWilddraw(id,storage):null;
    const parceiros=leitura.registro.operacoes.some(op=>op.itemId.startsWith("companheiro:"))?lerLedgerFamiliaresPermanentesWilddraw(id,storage):null;
    for(const op of leitura.registro.operacoes){
      if(op.itemId.startsWith("companheiro:")){
        const r=parceiros?.ok?parceiros.adquiridos.get(op.ficha):undefined;
        if(!r||idItemFamiliarWilddraw(r)!==op.itemId)return {ok:false,motivo:"Recibo de familiar do reforço inválido."};
      }
      if(op.itemId.startsWith("recompensa:")){
        const r=recompensas?.find(r=>idRecompensaWilddraw(r)===op.itemId);
        if(!r||fichaRecompensaWilddraw(r).id!==op.ficha)return {ok:false,motivo:"Recibo de recompensa do reforço inválido."};
      }
      if(op.itemId.startsWith("forja-regional:")){
        const r=forja?.ok?forja.fabricados.get(op.itemId):undefined;
        if(!r||fichaDoReciboForjaWilddraw(r)?.id!==op.ficha)return {ok:false,motivo:"Recibo de fabricação do reforço inválido."};
      }
    }
    return leitura;
  }
  catch{return {ok:false,motivo:"Não foi possível ler o histórico de reforços."};}
}
function storagePadrao():Armazenamento|undefined{
  try{return globalThis.localStorage;}catch{return undefined;}
}
/** Carteira v1 continua sendo receita bruta e não é sobrescrita; a disponibilidade considera o débito em ledger separado. */
export function saldoDisponivelAposReforcosWilddraw(id?:number,storage:Consulta|undefined=storagePadrao()):({ok:true;saldo:SaldoWilddraw;gastoReforco:number;gastoLoja:number;gastoAprimoramento?:number;gastoFamiliares?:number;gastoRedistribuicao?:number;gastoRecursos?:number}|{ok:false;motivo:string}){
  if(!contaValida(id)||!storage)return {ok:false,motivo:"Entre na sua conta para consultar reforços."};
  const r=lerRegistro(id,storage);if(!r.ok)return r;
  const loja=lerLedgerLojaWilddraw(id,storage);if(!loja.ok)return loja;
  const aprimoramentos=lerLedgerAprimoramentosWilddraw(id,storage,r.niveis);if(!aprimoramentos.ok)return aprimoramentos;
  const parceiros=lerLedgerFamiliaresPermanentesWilddraw(id,storage);if(!parceiros.ok)return parceiros;
  const evolucao=lerRegistroRedistribuicaoWilddraw(id,storage);if(!evolucao.ok)return evolucao;const materiais=lerForjaRegionalValidadaWilddraw(id,storage);if(!materiais.ok)return materiais;
  const bruto=saldoWilddraw(id,storage);
  return {ok:true,saldo:{moedas:Math.max(0,bruto.moedas-r.despesa-loja.despesa-aprimoramentos.despesa-parceiros.despesa-evolucao.despesa-materiais.despesa),diamantes:Math.max(0,bruto.diamantes-r.despesaDiamantes-loja.despesaDiamantes-aprimoramentos.despesaDiamantes-evolucao.despesaDiamantes-materiais.despesaDiamantes)},gastoReforco:r.despesa,gastoLoja:loja.despesa,...(aprimoramentos.despesa?{gastoAprimoramento:aprimoramentos.despesa}:{}),...(parceiros.despesa?{gastoFamiliares:parceiros.despesa}:{}),...(evolucao.despesa?{gastoRedistribuicao:evolucao.despesa}:{}),...(materiais.despesa?{gastoRecursos:materiais.despesa}:{})};
}
export function niveisReforcosWilddraw(id?:number,storage:Consulta|undefined=storagePadrao()):({ok:true;niveis:ReadonlyMap<string,number>}|{ok:false;motivo:string}){
  if(!contaValida(id)||!storage)return {ok:false,motivo:"Entre na conta para consultar reforços."};
  const r=lerRegistro(id,storage);
  return r.ok?{ok:true,niveis:r.niveis}:r;
}
export function atributosPecaAprimoradaWilddraw(ficha:FichaEquipamento,nivel:number,bonus?:AtributosEquipamento):AtributosEquipamento{
  const atributos=atributosReforcadosWilddraw(ficha,nivel);
  for(const [k] of ATRIBUTOS_EQUIPAMENTO){const n=bonus?.[k];if(typeof n==="number"&&Number.isFinite(n)&&n>0)atributos[k]=Math.min(limiteAtributo[k],(atributos[k]??0)+n);}
  return atributos;
}
export function atributosEquipadosComReforcosWilddraw(estado:InventarioWilddrawState,niveis:ReadonlyMap<string,number>,aprimoramentos?:ReadonlyMap<string,AtributosEquipamento>):AtributosEquipamento{
  const validado=interpretarInventarioWilddraw(estado),soma:AtributosEquipamento={};
  if(!validado)return soma;
  for(const id of new Set(Object.entries(validado.equipados).filter(([slot])=>slot!=="armaReserva").map(([,id])=>id))){
    const item=validado.itens.find(i=>i.id===id),ficha=item&&fichaEquipamento(item.ficha);
    if(!ficha)continue;
    const a=atributosPecaAprimoradaWilddraw(ficha,niveis.get(id!)??0,aprimoramentos?.get(id!));
    for(const [k] of ATRIBUTOS_EQUIPAMENTO)if(a[k]!==undefined&&(k!=="familiar"||!item?.companheiro))soma[k]=(soma[k]??0)+a[k]!;
  }
  return soma;
}
export type PedidoReforcoWilddraw={operacaoId:string;itemId:string;nivelEsperado:number;moeda?:"diamantes"};
export type ResultadoReforcoWilddraw=
  |{ok:true;status:"reforcado"|"duplicado";recibo:OperacaoReforcoWilddraw;saldo:SaldoWilddraw}
  |{ok:false;status:"invalido"|"saldo"|"conflito"|"falha"|"indeterminado";motivo:string};
const negar=(status:Extract<ResultadoReforcoWilddraw,{ok:false}>["status"],motivo:string):ResultadoReforcoWilddraw=>({ok:false,status,motivo});
function lockPadrao():LockReforcoWilddraw|undefined{
  try{
    const locks=globalThis.navigator?.locks;
    if(!locks)return undefined;
    return (chave,fn)=>locks.request(chave,{mode:"exclusive"},()=>fn());
  }catch{return undefined;}
}
function itemPresente(id:number,pedido:PedidoReforcoWilddraw,storage:Armazenamento):ItemInventario|undefined{
  const inventario=lerInventarioValidadoWilddraw(id,storage);
  if(!inventario)return undefined; // inventário corrompido não autoriza compra.
  return inventario.itens.find(i=>i.id===pedido.itemId&&i.local==="bolsa");
}
/** Debita e efetiva o nível juntos num único registro atômico de localStorage.
 * O lock é obrigatório porque read/modify/write não é atômico entre abas.
 * Não reescreve saldo, inventário, nem recibo de loot; requisição repetida não cobra novamente.
 * Não prova posse ou pagamento remotamente; não deve ser usada para ranking/eventos. */
export async function executarReforcoWilddraw(id:number|undefined,pedido:PedidoReforcoWilddraw,ambiente:AmbienteReforcoWilddraw={}):Promise<ResultadoReforcoWilddraw>{
  const storage=ambiente.storage??storagePadrao(),lock=ambiente.lock??lockPadrao();
  if(!contaValida(id)||!storage||!pedido||!operacaoValida(pedido.operacaoId)||typeof pedido.itemId!=="string"||!nivelValido(pedido.nivelEsperado)||!moedaDiamanteValida(pedido.moeda))return negar("invalido","Pedido de reforço inválido.");
  if(!lock)return negar("falha","Reforço indisponível neste navegador: não há proteção exclusiva de compra.");
  const chave=chaveReforcosWilddraw(id);
  try{return await lock(chave,()=>{
    const r=lerRegistro(id,storage);if(!r.ok)return negar("falha",r.motivo);
    const anterior=r.registro.operacoes.find(v=>v.id===pedido.operacaoId);
    const bruto=saldoWilddraw(id,storage);
    const loja=lerLedgerLojaWilddraw(id,storage);if(!loja.ok)return negar("falha",loja.motivo);
    const aprimoramentos=lerLedgerAprimoramentosWilddraw(id,storage,r.niveis);if(!aprimoramentos.ok)return negar("falha",aprimoramentos.motivo);
    const parceiros=lerLedgerFamiliaresPermanentesWilddraw(id,storage);if(!parceiros.ok)return negar("falha",parceiros.motivo);
    const evolucao=lerRegistroRedistribuicaoWilddraw(id,storage);if(!evolucao.ok)return negar("falha",evolucao.motivo);const materiais=lerForjaRegionalValidadaWilddraw(id,storage);if(!materiais.ok)return negar("falha",materiais.motivo);
    const saldo={moedas:Math.max(0,bruto.moedas-r.despesa-loja.despesa-aprimoramentos.despesa-parceiros.despesa-evolucao.despesa-materiais.despesa),diamantes:Math.max(0,bruto.diamantes-r.despesaDiamantes-loja.despesaDiamantes-aprimoramentos.despesaDiamantes-evolucao.despesaDiamantes-materiais.despesaDiamantes)};
    if(anterior){
      if(anterior.itemId!==pedido.itemId||anterior.de!==pedido.nivelEsperado||(anterior.diamantes!==undefined)!==(pedido.moeda==="diamantes"))return negar("conflito","Este identificador já pertence a outro pedido.");
      return {ok:true,status:"duplicado",recibo:anterior,saldo};
    }
    const item=itemPresente(id,pedido,storage);
    if(!item)return negar("invalido","Item não está disponível na bolsa.");
    const ficha=fichaEquipamento(item.ficha);if(!ficha)return negar("invalido","Ficha inválida.");
    const nivel=r.niveis.get(item.id)??0;
    if(nivel!==pedido.nivelEsperado)return negar("conflito","O nível mudou. Atualize a peça antes de reforçar.");
    const custo=custoReforcoWilddraw(ficha,nivel),moedas=pedido.moeda==="diamantes"?0:custo,diamantes=pedido.moeda==="diamantes"?custoReforcoDiamantesWilddraw(ficha,nivel):0;
    if(custo===undefined||moedas===undefined||diamantes===undefined)return negar("invalido","A peça já alcançou o nível máximo.");
    if(r.registro.operacoes.length>=2400)return negar("falha","Histórico de reforços atingiu o limite seguro.");
    if(saldo.moedas<moedas||saldo.diamantes<diamantes)return negar("saldo",diamantes?"Diamantes insuficientes.":"Moedas insuficientes.");
    const recibo:OperacaoReforcoWilddraw={id:pedido.operacaoId,itemId:item.id,ficha:item.ficha,de:nivel,para:nivel+1,moedas,...(diamantes?{diamantes,conta:id}:{})};
    const novo:RegistroReforcosWilddraw={v:1,operacoes:[...r.registro.operacoes,recibo]};
    try{storage.setItem(chave,JSON.stringify(novo));}
    catch{
      // Retry pode confirmar uma gravação cujo retorno falhou, sem duplicar a cobrança.
      const depois=lerRegistro(id,storage);
      if(!depois.ok)return negar("indeterminado","Não foi possível confirmar. Repita o mesmo pedido para recuperar o resultado.");
      if(!depois.registro.operacoes.some(v=>v.id===recibo.id))return negar("falha","Nenhuma mudança de reforço foi confirmada.");
    }
    const saldoNovo={moedas:saldo.moedas-moedas,diamantes:saldo.diamantes-diamantes};
    try{if(typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO_REFORCOS_WILDDRAW,{detail:id}));}catch{/* persistência já confirmada */}
    return {ok:true,status:"reforcado",recibo,saldo:saldoNovo};
  });}catch{return negar("falha","Não foi possível obter acesso exclusivo ao reforço ou ler este item.");}
}
