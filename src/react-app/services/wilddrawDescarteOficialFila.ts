import {validarPedidoDescarteWilddraw,validarCotacaoDescarteWilddraw,validarReciboDescarteWilddraw,type PedidoDescarteWilddraw,type AcaoDescarteWilddraw,type ReciboDescarteWilddraw,creditoDescarte,materialDescarte} from "./wilddrawDescarteOficialContrato.ts";

export type IntencaoDescarteOficialWilddraw={v:1;conta:number;pedido:PedidoDescarteWilddraw;acao:"executar"|"abandonar";ficha:string;credito:number;material:string|null;quantidade:number|null;moedas:number;diamantes:number};
export type RepoIntencaoDescarteOficialWilddraw={ler:(conta:number)=>Promise<unknown>;reservar:(i:IntencaoDescarteOficialWilddraw)=>Promise<boolean>;marcarAbandono:(i:IntencaoDescarteOficialWilddraw)=>Promise<boolean>;limpar:(conta:number,p:PedidoDescarteWilddraw)=>Promise<boolean>};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
export function intencaoDescarteOficialValida(v:unknown,c:number):v is IntencaoDescarteOficialWilddraw{
 if(!obj(v)||Object.keys(v).length!==10||v.v!==1||!Number.isSafeInteger(c)||c<1||v.conta!==c||!validarPedidoDescarteWilddraw(v.pedido)||!(v.acao==="executar"||v.acao==="abandonar")||typeof v.ficha!=="string"||creditoDescarte(v.ficha)<=0||typeof v.moedas!=="number"||!Number.isSafeInteger(v.moedas)||v.moedas<0||typeof v.diamantes!=="number"||!Number.isSafeInteger(v.diamantes)||v.diamantes<0)return false;
 return v.pedido.acao==="VENDER"?v.credito===creditoDescarte(v.ficha)&&v.material===null&&v.quantidade===null:v.credito===0&&v.material===materialDescarte(v.ficha)&&typeof v.quantidade==="number"&&Number.isInteger(v.quantidade)&&v.quantidade>=1&&v.quantidade<=99;
}
export function mesmoPedidoDescarteOficial(a:PedidoDescarteWilddraw,b:PedidoDescarteWilddraw){return a.idOperacao===b.idOperacao&&a.versao===b.versao&&a.acao===b.acao&&a.item===b.item&&a.revisaoBase===b.revisaoBase;}
const BANCO="nord-wilddraw-descarte-oficial-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
 r.onblocked=()=>{bloqueado=true;reject(Error("Descarte bloqueada."));};r.onerror=()=>reject(r.error??Error("Descarte indisponivel."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(c:number,f:(r:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(c);let ok=false;
 q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Pedido nao gravado."));
 });}finally{db.close();}}
export const repositorioDescarteOficialWilddraw:RepoIntencaoDescarteOficialWilddraw={
 async ler(c){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(TABELA),q=t.objectStore(TABELA).get(c);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(i){if(!intencaoDescarteOficialValida(i,i.conta)||i.acao!=="executar")return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(r!==undefined)return false;s.add(i);return true;});},
 marcarAbandono(i){if(!intencaoDescarteOficialValida(i,i.conta))return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(!intencaoDescarteOficialValida(r,i.conta)||!mesmoPedidoDescarteOficial(r.pedido,i.pedido))return false;s.put({...r,acao:"abandonar"});return true;});},
 limpar(c,p){return alterar(c,(r,s)=>{if(!intencaoDescarteOficialValida(r,c)||!mesmoPedidoDescarteOficial(r.pedido,p))return false;s.delete(c);return true;});},
};
type Api={
 cotacaoDescarte:(s?:AbortSignal)=>Promise<unknown>;
 reciboDescarte:(id:string,s?:AbortSignal)=>Promise<unknown>;
 executarDescarte:(p:PedidoDescarteWilddraw,s?:AbortSignal)=>Promise<unknown>;
 abandonarDescarte:(p:PedidoDescarteWilddraw,s?:AbortSignal)=>Promise<unknown>;
};
export type ResultadoDescarteWilddraw={situacao:"executada";recibo:ReciboDescarteWilddraw}|{situacao:"abandonada"|"vazia"|"pendente"|"falha_local"|"sessao"|"conflito"};
/** O UUID permanece na fila mesmo sem resposta. Somente recibo terminal validado o remove. */
export function criarFilaDescarteWilddraw(op:{conta:number;repo:RepoIntencaoDescarteOficialWilddraw;api:Api;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 if(!Number.isSafeInteger(op.conta)||op.conta<1)throw Error("Conta invalida.");
 const id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(15000);let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const v=await op.repo.ler(op.conta);if(v===null||v===undefined)return null;if(!intencaoDescarteOficialValida(v,op.conta))throw Error("Intencao corrompida; preservada.");return v;}
 async function finalizar(i:IntencaoDescarteOficialWilddraw,r:ReciboDescarteWilddraw):Promise<ResultadoDescarteWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  if(!r.abandonada&&(r.ficha!==i.ficha||r.credito!==i.credito||r.material!==i.material||r.quantidade!==i.quantidade||r.moedas!==i.moedas||r.diamantes!==i.diamantes))return {situacao:"conflito"}; await op.repo.limpar(op.conta,i.pedido);return r.abandonada?{situacao:"abandonada"}:{situacao:"executada",recibo:r};
 }
 async function executar(i:IntencaoDescarteOficialWilddraw):Promise<ResultadoDescarteWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};const p=i.pedido;
  try{
   const anterior=await op.api.reciboDescarte(p.idOperacao,prazo());if(!op.sessaoAtiva())return {situacao:"sessao"};
   if(anterior!==null){const r=validarReciboDescarteWilddraw(anterior,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};}
   const atual=await ler();if(!atual||!mesmoPedidoDescarteOficial(atual.pedido,p))return {situacao:"conflito"};
   if(!op.sessaoAtiva())return {situacao:"sessao"};
   const bruto=atual.acao==="abandonar"?await op.api.abandonarDescarte(p,prazo()):await op.api.executarDescarte(p,prazo());
   const r=validarReciboDescarteWilddraw(bruto,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};
  }catch{return {situacao:op.sessaoAtiva()?"pendente":"sessao"};}
 }
 async function pedir(c:unknown,acao:AcaoDescarteWilddraw):Promise<ResultadoDescarteWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  const cot=validarCotacaoDescarteWilddraw(c);
  if(!cot||!cot.liberada)return {situacao:"conflito"};
  const o=cot.itens.find(i=>i.item===acao.item);
  if(!o||o.protegida||o.favorito||acao.acao==="DESMONTAR"&&o.quantidade>=99||acao.acao==="VENDER"&&cot.moedas>Number.MAX_SAFE_INTEGER-o.credito)return {situacao:"conflito"};
  try{
   if(await ler())return {situacao:"pendente"};
   const venda=acao.acao==="VENDER";
   const i:IntencaoDescarteOficialWilddraw={v:1,conta:op.conta,acao:"executar",pedido:{idOperacao:id(),versao:cot.versao,revisaoBase:cot.revisaoCarteira,...acao},ficha:o.ficha,credito:venda?o.credito:0,material:venda?null:o.material,quantidade:venda?null:o.quantidade+1,moedas:cot.moedas+(venda?o.credito:0),diamantes:cot.diamantes};
   if(!intencaoDescarteOficialValida(i,op.conta)||!await op.repo.reservar(i))return {situacao:"falha_local"};return executar(i);
  }catch{return {situacao:"falha_local"};}
 }
 async function retomar(abandonar=false):Promise<ResultadoDescarteWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  try{const i=await ler();if(!i)return {situacao:"vazia"};if(abandonar&&i.acao!=="abandonar"&&!await op.repo.marcarAbandono(i))return {situacao:"falha_local"};return executar(i);}catch{return {situacao:"falha_local"};}
 }
 return {ler:()=>serial(ler),pedir:(c:unknown,a:AcaoDescarteWilddraw)=>serial(()=>pedir(c,a)),retomar:()=>serial(()=>retomar()),abandonar:()=>serial(()=>retomar(true))};
}