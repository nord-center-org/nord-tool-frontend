import {VERSAO_LOJA_OFICIAL_WILDDRAW,VERSAO_MERCADORES_OFICIAIS_WILDDRAW,validarPedidoLojaOficial,validarCotacaoLojaOficial,validarCotacaoMercadorOficial,validarReciboLojaOficial,validarAbandonoLojaOficial,type PedidoLojaOficialWilddraw,type ProdutoLojaOficialWilddraw,type ReciboLojaOficialWilddraw} from "./wilddrawLojaOficialContrato.ts";
import type {criarTransporteEconomiaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
export type IntencaoLojaOficialWilddraw={conta:number;pedido:PedidoLojaOficialWilddraw;acao:"comprar"|"abandonar"}&({v:1}|{v:2;precoEsperado:number});
export type RepoIntencaoLojaOficialWilddraw={ler:(conta:number)=>Promise<unknown>;reservar:(i:IntencaoLojaOficialWilddraw)=>Promise<boolean>;marcarAbandono:(i:IntencaoLojaOficialWilddraw)=>Promise<boolean>;limpar:(conta:number,p:PedidoLojaOficialWilddraw)=>Promise<boolean>};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
export function intencaoLojaOficialValida(v:unknown,c:number):v is IntencaoLojaOficialWilddraw{
 if(!obj(v)||!Number.isSafeInteger(c)||c<1||v.conta!==c||!validarPedidoLojaOficial(v.pedido)||(v.acao!=="comprar"&&v.acao!=="abandonar"))return false;
 return v.v===1&&Object.keys(v).length===4&&v.pedido.versao===VERSAO_LOJA_OFICIAL_WILDDRAW||v.v===2&&Object.keys(v).length===5&&v.pedido.versao===VERSAO_MERCADORES_OFICIAIS_WILDDRAW&&typeof v.precoEsperado==="number"&&[176,167,158].includes(v.precoEsperado);
}
export function mesmoPedidoLojaOficial(a:PedidoLojaOficialWilddraw,b:PedidoLojaOficialWilddraw){return a.idOperacao===b.idOperacao&&a.versao===b.versao&&a.dia===b.dia&&a.produto===b.produto&&a.revisaoBase===b.revisaoBase;}
const BANCO="nord-wilddraw-loja-oficial-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
 r.onblocked=()=>{bloqueado=true;reject(Error("Loja bloqueada."));};r.onerror=()=>reject(r.error??Error("Loja indisponivel."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(c:number,f:(r:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(c);let ok=false;
 q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Pedido nao gravado."));
 });}finally{db.close();}}
export const repositorioLojaOficialWilddraw:RepoIntencaoLojaOficialWilddraw={
 async ler(c){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(TABELA),q=t.objectStore(TABELA).get(c);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(i){if(!intencaoLojaOficialValida(i,i.conta)||i.acao!=="comprar")return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(r!==undefined)return false;s.add(i);return true;});},
 marcarAbandono(i){if(!intencaoLojaOficialValida(i,i.conta))return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(!intencaoLojaOficialValida(r,i.conta)||!mesmoPedidoLojaOficial(r.pedido,i.pedido))return false;s.put({...r,acao:"abandonar"});return true;});},
 limpar(c,p){return alterar(c,(r,s)=>{if(!intencaoLojaOficialValida(r,c)||!mesmoPedidoLojaOficial(r.pedido,p))return false;s.delete(c);return true;});},
};
type Api=Pick<ReturnType<typeof criarTransporteEconomiaV2Wilddraw>,"cotacaoLoja"|"reciboLoja"|"comprarLoja"|"abandonarLoja">;
export type ResultadoLojaOficialWilddraw={situacao:"comprada";recibo:ReciboLojaOficialWilddraw}|{situacao:"abandonada"|"vazia"|"pendente"|"falha_local"|"sessao"|"conflito"};
/** Mantem o mesmo UUID apos timeout/reload. Cancelar exige cercamento no servidor;
 * a ausencia de recibo numa consulta nao significa que um POST antigo nao chegou. */
export function criarFilaLojaOficialWilddraw(op:{conta:number;repo:RepoIntencaoLojaOficialWilddraw;api:Api;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 if(!Number.isSafeInteger(op.conta)||op.conta<1)throw Error("Conta invalida.");
 const id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(15000);let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const v=await op.repo.ler(op.conta);if(v===null||v===undefined)return null;if(!intencaoLojaOficialValida(v,op.conta))throw Error("Intencao corrompida; preservada.");return v;}
 async function finalizar(i:IntencaoLojaOficialWilddraw,r:ReciboLojaOficialWilddraw|null):Promise<ResultadoLojaOficialWilddraw>{const p=i.pedido;if(r&&i.v===2&&r.preco!==i.precoEsperado)return {situacao:"conflito"};
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  await op.repo.limpar(op.conta,p);return r?{situacao:"comprada",recibo:r}:{situacao:"abandonada"};
 }
 async function executar(i:IntencaoLojaOficialWilddraw):Promise<ResultadoLojaOficialWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};const p=i.pedido;
  try{
   const anterior=await op.api.reciboLoja(p.idOperacao,prazo());if(!op.sessaoAtiva())return {situacao:"sessao"};
   if(anterior!==null){const r=validarReciboLojaOficial(anterior,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};}
   // Outra aba pode ter marcado abandono enquanto a consulta estava em curso.
   const atual=await ler();if(!atual||!mesmoPedidoLojaOficial(atual.pedido,p))return {situacao:"conflito"};
   if(!op.sessaoAtiva())return {situacao:"sessao"};
   if(atual.acao==="abandonar"){
    const a=validarAbandonoLojaOficial(await op.api.abandonarLoja(p,prazo()),p);return a?await finalizar(atual,a.recibo):{situacao:"conflito"};
   }
   const r=validarReciboLojaOficial(await op.api.comprarLoja(p,prazo()),p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};
  }catch{return {situacao:op.sessaoAtiva()?"pendente":"sessao"};}
 }
 async function comprar(c:unknown,produto:ProdutoLojaOficialWilddraw):Promise<ResultadoLojaOficialWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  const cot=validarCotacaoLojaOficial(c)??validarCotacaoMercadorOficial(c),o=cot?.ofertas.find(v=>v.produto===produto);if(!cot||!o||!cot.liberada||!cot.espaco||!o.restante||cot.moedas<o.preco||("ativa" in o&&(!o.ativa||!o.liberada)))return {situacao:"conflito"};
  try{
   if(await ler())return {situacao:"pendente"};
   const comum={conta:op.conta,acao:"comprar" as const,pedido:{idOperacao:id(),versao:cot.versao,dia:cot.dia,produto,revisaoBase:cot.revisaoCarteira}};const i:IntencaoLojaOficialWilddraw=cot.versao===VERSAO_MERCADORES_OFICIAIS_WILDDRAW?{...comum,v:2,precoEsperado:o.preco}:{...comum,v:1};
   if(!intencaoLojaOficialValida(i,op.conta)||!await op.repo.reservar(i))return {situacao:"falha_local"};return executar(i);
  }catch{return {situacao:"falha_local"};}
 }
 async function retomar(abandonar=false):Promise<ResultadoLojaOficialWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  try{const i=await ler();if(!i)return {situacao:"vazia"};if(abandonar&&i.acao!=="abandonar"&&!await op.repo.marcarAbandono(i))return {situacao:"falha_local"};return executar(i);}catch{return {situacao:"falha_local"};}
 }
 return {ler:()=>serial(ler),comprar:(c:unknown,p:ProdutoLojaOficialWilddraw)=>serial(()=>comprar(c,p)),retomar:()=>serial(()=>retomar()),abandonar:()=>serial(()=>retomar(true))};
}
