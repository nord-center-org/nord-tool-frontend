import {validarPedidoForjaRegionalOficial,validarCotacaoForjaRegionalOficial,validarReciboForjaRegionalOficial,biomaForjaRegionalOficial,type PedidoForjaRegionalOficial,type ReciboForjaRegionalOficial} from "./wilddrawForjaRegionalOficialContrato.ts";

export type IntencaoForjaRegionalOficialWilddraw={v:1;conta:number;pedido:PedidoForjaRegionalOficial;acao:"executar"|"abandonar";fragmentos:number;sucata:number;moedas:number;diamantes:number};
export type RepoIntencaoForjaRegionalOficialWilddraw={ler:(conta:number)=>Promise<unknown>;reservar:(i:IntencaoForjaRegionalOficialWilddraw)=>Promise<boolean>;marcarAbandono:(i:IntencaoForjaRegionalOficialWilddraw)=>Promise<boolean>;limpar:(conta:number,p:PedidoForjaRegionalOficial)=>Promise<boolean>};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const nat=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
export function intencaoForjaRegionalOficialValida(v:unknown,c:number):v is IntencaoForjaRegionalOficialWilddraw{
 return obj(v)&&Object.keys(v).length===8&&v.v===1&&nat(c)&&c>0&&v.conta===c&&validarPedidoForjaRegionalOficial(v.pedido)&&(v.acao==="executar"||v.acao==="abandonar")&&nat(v.fragmentos)&&v.fragmentos<=97&&nat(v.sucata)&&v.sucata<=98&&nat(v.moedas)&&nat(v.diamantes);
}
export function mesmoPedidoForjaRegionalOficial(a:PedidoForjaRegionalOficial,b:PedidoForjaRegionalOficial){return a.idOperacao===b.idOperacao&&a.versao===b.versao&&a.bioma===b.bioma&&a.revisaoBase===b.revisaoBase;}
const BANCO="nord-wilddraw-forja-regional-oficial-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
 r.onblocked=()=>{bloqueado=true;reject(Error("ForjaRegional bloqueada."));};r.onerror=()=>reject(r.error??Error("ForjaRegional indisponivel."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(c:number,f:(r:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(c);let ok=false;
 q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Pedido nao gravado."));
 });}finally{db.close();}}
export const repositorioForjaRegionalOficialWilddraw:RepoIntencaoForjaRegionalOficialWilddraw={
 async ler(c){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(TABELA),q=t.objectStore(TABELA).get(c);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(i){if(!intencaoForjaRegionalOficialValida(i,i.conta)||i.acao!=="executar")return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(r!==undefined)return false;s.add(i);return true;});},
 marcarAbandono(i){if(!intencaoForjaRegionalOficialValida(i,i.conta))return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(!intencaoForjaRegionalOficialValida(r,i.conta)||!mesmoPedidoForjaRegionalOficial(r.pedido,i.pedido))return false;s.put({...r,acao:"abandonar"});return true;});},
 limpar(c,p){return alterar(c,(r,s)=>{if(!intencaoForjaRegionalOficialValida(r,c)||!mesmoPedidoForjaRegionalOficial(r.pedido,p))return false;s.delete(c);return true;});},
};
type Api={
 cotacaoForjaRegional:(s?:AbortSignal)=>Promise<unknown>;
 reciboForjaRegional:(id:string,s?:AbortSignal)=>Promise<unknown>;
 executarForjaRegional:(p:PedidoForjaRegionalOficial,s?:AbortSignal)=>Promise<unknown>;
 abandonarForjaRegional:(p:PedidoForjaRegionalOficial,s?:AbortSignal)=>Promise<unknown>;
};
export type ResultadoForjaRegionalWilddraw={situacao:"executada";recibo:ReciboForjaRegionalOficial}|{situacao:"abandonada"|"vazia"|"pendente"|"falha_local"|"sessao"|"conflito"};
/** O UUID permanece na fila mesmo sem resposta. Somente recibo terminal validado o remove. */
export function criarFilaForjaRegionalWilddraw(op:{conta:number;repo:RepoIntencaoForjaRegionalOficialWilddraw;api:Api;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 if(!Number.isSafeInteger(op.conta)||op.conta<1)throw Error("Conta invalida.");
 const id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(15000);let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const v=await op.repo.ler(op.conta);if(v===null||v===undefined)return null;if(!intencaoForjaRegionalOficialValida(v,op.conta))throw Error("Intencao corrompida; preservada.");return v;}
 async function finalizar(i:IntencaoForjaRegionalOficialWilddraw,r:ReciboForjaRegionalOficial):Promise<ResultadoForjaRegionalWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  if(!r.abandonada&&(r.fragmentos!==i.fragmentos||r.sucata!==i.sucata||r.moedas!==i.moedas||r.diamantes!==i.diamantes))return {situacao:"conflito"}; if(!await op.repo.limpar(op.conta,i.pedido))return {situacao:"conflito"};return r.abandonada?{situacao:"abandonada"}:{situacao:"executada",recibo:r};
 }
 async function executar(i:IntencaoForjaRegionalOficialWilddraw):Promise<ResultadoForjaRegionalWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};const p=i.pedido;
  try{
   const anterior=await op.api.reciboForjaRegional(p.idOperacao,prazo());if(!op.sessaoAtiva())return {situacao:"sessao"};
   if(anterior!==null){const r=validarReciboForjaRegionalOficial(anterior,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};}
   const atual=await ler();if(!atual||!mesmoPedidoForjaRegionalOficial(atual.pedido,p))return {situacao:"conflito"};
   if(!op.sessaoAtiva())return {situacao:"sessao"};
   const bruto=atual.acao==="abandonar"?await op.api.abandonarForjaRegional(p,prazo()):await op.api.executarForjaRegional(p,prazo());
   const r=validarReciboForjaRegionalOficial(bruto,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};
  }catch{return {situacao:op.sessaoAtiva()?"pendente":"sessao"};}
 }
 async function pedir(c:unknown,bioma:string):Promise<ResultadoForjaRegionalWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  const cot=validarCotacaoForjaRegionalOficial(c);
  if(!cot||!cot.liberada||!biomaForjaRegionalOficial(bioma))return {situacao:"conflito"};
  const o=cot.receitas.find(i=>i.bioma===bioma);
  if(!o||!o.disponivel)return {situacao:"conflito"};
  try{
   if(await ler())return {situacao:"pendente"};
   const i:IntencaoForjaRegionalOficialWilddraw={v:1,conta:op.conta,acao:"executar",pedido:{idOperacao:id(),versao:cot.versao,revisaoBase:cot.revisaoCarteira,bioma},fragmentos:o.fragmentos-2,sucata:o.sucata-1,moedas:cot.moedas,diamantes:cot.diamantes};
   if(!intencaoForjaRegionalOficialValida(i,op.conta)||!await op.repo.reservar(i))return {situacao:"falha_local"};return executar(i);
  }catch{return {situacao:"falha_local"};}
 }
 async function retomar(abandonar=false):Promise<ResultadoForjaRegionalWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  try{const i=await ler();if(!i)return {situacao:"vazia"};if(abandonar&&i.acao!=="abandonar"&&!await op.repo.marcarAbandono(i))return {situacao:"falha_local"};return executar(i);}catch{return {situacao:"falha_local"};}
 }
 return {ler:()=>serial(ler),pedir:(c:unknown,a:string)=>serial(()=>pedir(c,a)),retomar:()=>serial(()=>retomar()),abandonar:()=>serial(()=>retomar(true))};
}