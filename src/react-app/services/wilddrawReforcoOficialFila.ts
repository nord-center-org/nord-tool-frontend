import {validarPedidoReforcoOficial,validarCotacaoReforcoOficial,validarReciboReforcoOficial,precoReforcoOficial,type PedidoReforcoOficial,type AcaoReforcoOficial,type ReciboReforcoOficial} from "./wilddrawReforcoOficialContrato.ts";

export type IntencaoReforcoOficialWilddraw={v:1;conta:number;pedido:PedidoReforcoOficial;acao:"executar"|"abandonar";ficha:string;preco:number;moedas:number;diamantes:number};
export type RepoIntencaoReforcoOficialWilddraw={ler:(conta:number)=>Promise<unknown>;reservar:(i:IntencaoReforcoOficialWilddraw)=>Promise<boolean>;marcarAbandono:(i:IntencaoReforcoOficialWilddraw)=>Promise<boolean>;limpar:(conta:number,p:PedidoReforcoOficial)=>Promise<boolean>};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const nat=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
export function intencaoReforcoOficialValida(v:unknown,c:number):v is IntencaoReforcoOficialWilddraw{
 return obj(v)&&Object.keys(v).length===8&&v.v===1&&nat(c)&&c>0&&v.conta===c&&validarPedidoReforcoOficial(v.pedido)&&(v.acao==="executar"||v.acao==="abandonar")&&typeof v.ficha==="string"&&nat(v.preco)&&v.preco>0&&v.preco===precoReforcoOficial(v.ficha,v.pedido.nivelBase,v.pedido.moeda)&&nat(v.moedas)&&nat(v.diamantes);
}
export function mesmoPedidoReforcoOficial(a:PedidoReforcoOficial,b:PedidoReforcoOficial){return a.idOperacao===b.idOperacao&&a.versao===b.versao&&a.moeda===b.moeda&&a.item===b.item&&a.nivelBase===b.nivelBase&&a.revisaoBase===b.revisaoBase;}
const BANCO="nord-wilddraw-reforco-oficial-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
 r.onblocked=()=>{bloqueado=true;reject(Error("Reforco bloqueada."));};r.onerror=()=>reject(r.error??Error("Reforco indisponivel."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(c:number,f:(r:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(c);let ok=false;
 q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Pedido nao gravado."));
 });}finally{db.close();}}
export const repositorioReforcoOficialWilddraw:RepoIntencaoReforcoOficialWilddraw={
 async ler(c){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(TABELA),q=t.objectStore(TABELA).get(c);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(i){if(!intencaoReforcoOficialValida(i,i.conta)||i.acao!=="executar")return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(r!==undefined)return false;s.add(i);return true;});},
 marcarAbandono(i){if(!intencaoReforcoOficialValida(i,i.conta))return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(!intencaoReforcoOficialValida(r,i.conta)||!mesmoPedidoReforcoOficial(r.pedido,i.pedido))return false;s.put({...r,acao:"abandonar"});return true;});},
 limpar(c,p){return alterar(c,(r,s)=>{if(!intencaoReforcoOficialValida(r,c)||!mesmoPedidoReforcoOficial(r.pedido,p))return false;s.delete(c);return true;});},
};
type Api={
 cotacaoReforco:(s?:AbortSignal)=>Promise<unknown>;
 reciboReforco:(id:string,s?:AbortSignal)=>Promise<unknown>;
 executarReforco:(p:PedidoReforcoOficial,s?:AbortSignal)=>Promise<unknown>;
 abandonarReforco:(p:PedidoReforcoOficial,s?:AbortSignal)=>Promise<unknown>;
};
export type ResultadoReforcoWilddraw={situacao:"executada";recibo:ReciboReforcoOficial}|{situacao:"abandonada"|"vazia"|"pendente"|"falha_local"|"sessao"|"conflito"};
/** O UUID permanece na fila mesmo sem resposta. Somente recibo terminal validado o remove. */
export function criarFilaReforcoWilddraw(op:{conta:number;repo:RepoIntencaoReforcoOficialWilddraw;api:Api;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 if(!Number.isSafeInteger(op.conta)||op.conta<1)throw Error("Conta invalida.");
 const id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(15000);let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const v=await op.repo.ler(op.conta);if(v===null||v===undefined)return null;if(!intencaoReforcoOficialValida(v,op.conta))throw Error("Intencao corrompida; preservada.");return v;}
 async function finalizar(i:IntencaoReforcoOficialWilddraw,r:ReciboReforcoOficial):Promise<ResultadoReforcoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  if(!r.abandonada&&(r.ficha!==i.ficha||r.preco!==i.preco||r.nivel!==i.pedido.nivelBase+1||r.moedas!==i.moedas||r.diamantes!==i.diamantes))return {situacao:"conflito"}; if(!await op.repo.limpar(op.conta,i.pedido))return {situacao:"conflito"};return r.abandonada?{situacao:"abandonada"}:{situacao:"executada",recibo:r};
 }
 async function executar(i:IntencaoReforcoOficialWilddraw):Promise<ResultadoReforcoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};const p=i.pedido;
  try{
   const anterior=await op.api.reciboReforco(p.idOperacao,prazo());if(!op.sessaoAtiva())return {situacao:"sessao"};
   if(anterior!==null){const r=validarReciboReforcoOficial(anterior,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};}
   const atual=await ler();if(!atual||!mesmoPedidoReforcoOficial(atual.pedido,p))return {situacao:"conflito"};
   if(!op.sessaoAtiva())return {situacao:"sessao"};
   const bruto=atual.acao==="abandonar"?await op.api.abandonarReforco(p,prazo()):await op.api.executarReforco(p,prazo());
   const r=validarReciboReforcoOficial(bruto,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};
  }catch{return {situacao:op.sessaoAtiva()?"pendente":"sessao"};}
 }
 async function pedir(c:unknown,acao:AcaoReforcoOficial):Promise<ResultadoReforcoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  const cot=validarCotacaoReforcoOficial(c);
  if(!cot||!cot.liberada)return {situacao:"conflito"};
  const o=cot.itens.find(i=>i.item===acao.item);
  if(!o||!o.disponivel||!(acao.moeda==="MOEDAS"||acao.moeda==="DIAMANTES"))return {situacao:"conflito"};
  const preco=acao.moeda==="MOEDAS"?o.moedas:o.diamantes;
  if(preco===null||(acao.moeda==="MOEDAS"?cot.moedas:cot.diamantes)<preco)return {situacao:"conflito"};
  try{
   if(await ler())return {situacao:"pendente"};
   const i:IntencaoReforcoOficialWilddraw={v:1,conta:op.conta,acao:"executar",pedido:{idOperacao:id(),versao:cot.versao,revisaoBase:cot.revisaoCarteira,nivelBase:o.nivel,...acao},ficha:o.ficha,preco,moedas:cot.moedas-(acao.moeda==="MOEDAS"?preco:0),diamantes:cot.diamantes-(acao.moeda==="DIAMANTES"?preco:0)};
   if(!intencaoReforcoOficialValida(i,op.conta)||!await op.repo.reservar(i))return {situacao:"falha_local"};return executar(i);
  }catch{return {situacao:"falha_local"};}
 }
 async function retomar(abandonar=false):Promise<ResultadoReforcoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  try{const i=await ler();if(!i)return {situacao:"vazia"};if(abandonar&&i.acao!=="abandonar"&&!await op.repo.marcarAbandono(i))return {situacao:"falha_local"};return executar(i);}catch{return {situacao:"falha_local"};}
 }
 return {ler:()=>serial(ler),pedir:(c:unknown,a:AcaoReforcoOficial)=>serial(()=>pedir(c,a)),retomar:()=>serial(()=>retomar()),abandonar:()=>serial(()=>retomar(true))};
}