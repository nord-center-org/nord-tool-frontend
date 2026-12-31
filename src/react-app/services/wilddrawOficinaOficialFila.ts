import {validarPedidoOficinaWilddraw,validarCotacaoOficinaWilddraw,validarReciboOficinaWilddraw,type PedidoOficinaWilddraw,type AcaoOficinaWilddraw,type ReciboOficinaWilddraw} from "./wilddrawOficinaOficialContrato.ts";

export type IntencaoOficinaOficialWilddraw={v:1;conta:number;pedido:PedidoOficinaWilddraw;acao:"executar"|"abandonar"};
export type RepoIntencaoOficinaOficialWilddraw={ler:(conta:number)=>Promise<unknown>;reservar:(i:IntencaoOficinaOficialWilddraw)=>Promise<boolean>;marcarAbandono:(i:IntencaoOficinaOficialWilddraw)=>Promise<boolean>;limpar:(conta:number,p:PedidoOficinaWilddraw)=>Promise<boolean>};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
export function intencaoOficinaOficialValida(v:unknown,c:number):v is IntencaoOficinaOficialWilddraw{
 return obj(v)&&Object.keys(v).length===4&&v.v===1&&Number.isSafeInteger(c)&&c>0&&v.conta===c&&validarPedidoOficinaWilddraw(v.pedido)&&(v.acao==="executar"||v.acao==="abandonar");
}
export function mesmoPedidoOficinaOficial(a:PedidoOficinaWilddraw,b:PedidoOficinaWilddraw){return a.idOperacao===b.idOperacao&&a.versao===b.versao&&a.dia===b.dia&&a.acao===b.acao&&a.produto===b.produto&&a.revisaoBase===b.revisaoBase;}
const BANCO="nord-wilddraw-oficina-oficial-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
 r.onblocked=()=>{bloqueado=true;reject(Error("Oficina bloqueada."));};r.onerror=()=>reject(r.error??Error("Oficina indisponivel."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(c:number,f:(r:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(c);let ok=false;
 q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Pedido nao gravado."));
 });}finally{db.close();}}
export const repositorioOficinaOficialWilddraw:RepoIntencaoOficinaOficialWilddraw={
 async ler(c){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(TABELA),q=t.objectStore(TABELA).get(c);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(i){if(!intencaoOficinaOficialValida(i,i.conta)||i.acao!=="executar")return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(r!==undefined)return false;s.add(i);return true;});},
 marcarAbandono(i){if(!intencaoOficinaOficialValida(i,i.conta))return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(!intencaoOficinaOficialValida(r,i.conta)||!mesmoPedidoOficinaOficial(r.pedido,i.pedido))return false;s.put({...r,acao:"abandonar"});return true;});},
 limpar(c,p){return alterar(c,(r,s)=>{if(!intencaoOficinaOficialValida(r,c)||!mesmoPedidoOficinaOficial(r.pedido,p))return false;s.delete(c);return true;});},
};
type Api={
 cotacaoOficina:(s?:AbortSignal)=>Promise<unknown>;
 reciboOficina:(id:string,s?:AbortSignal)=>Promise<unknown>;
 executarOficina:(p:PedidoOficinaWilddraw,s?:AbortSignal)=>Promise<unknown>;
 abandonarOficina:(p:PedidoOficinaWilddraw,s?:AbortSignal)=>Promise<unknown>;
};
export type ResultadoOficinaWilddraw={situacao:"executada";recibo:ReciboOficinaWilddraw}|{situacao:"abandonada"|"vazia"|"pendente"|"falha_local"|"sessao"|"conflito"};
/** O UUID permanece na fila mesmo sem resposta. Somente recibo terminal validado o remove. */
export function criarFilaOficinaWilddraw(op:{conta:number;repo:RepoIntencaoOficinaOficialWilddraw;api:Api;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 if(!Number.isSafeInteger(op.conta)||op.conta<1)throw Error("Conta invalida.");
 const id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(15000);let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const v=await op.repo.ler(op.conta);if(v===null||v===undefined)return null;if(!intencaoOficinaOficialValida(v,op.conta))throw Error("Intencao corrompida; preservada.");return v;}
 async function finalizar(p:PedidoOficinaWilddraw,r:ReciboOficinaWilddraw):Promise<ResultadoOficinaWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  await op.repo.limpar(op.conta,p);return r.abandonada?{situacao:"abandonada"}:{situacao:"executada",recibo:r};
 }
 async function executar(i:IntencaoOficinaOficialWilddraw):Promise<ResultadoOficinaWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};const p=i.pedido;
  try{
   const anterior=await op.api.reciboOficina(p.idOperacao,prazo());if(!op.sessaoAtiva())return {situacao:"sessao"};
   if(anterior!==null){const r=validarReciboOficinaWilddraw(anterior,p.idOperacao,p);return r?await finalizar(p,r):{situacao:"conflito"};}
   const atual=await ler();if(!atual||!mesmoPedidoOficinaOficial(atual.pedido,p))return {situacao:"conflito"};
   if(!op.sessaoAtiva())return {situacao:"sessao"};
   const bruto=atual.acao==="abandonar"?await op.api.abandonarOficina(p,prazo()):await op.api.executarOficina(p,prazo());
   const r=validarReciboOficinaWilddraw(bruto,p.idOperacao,p);return r?await finalizar(p,r):{situacao:"conflito"};
  }catch{return {situacao:op.sessaoAtiva()?"pendente":"sessao"};}
 }
 async function pedir(c:unknown,acao:AcaoOficinaWilddraw):Promise<ResultadoOficinaWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  const cot=validarCotacaoOficinaWilddraw(c);
  if(!cot||!cot.liberada)return {situacao:"conflito"};
  if(acao.acao==="COMPRAR"){const o=cot.materiais.find(m=>m.produto===acao.produto);if(!o||!o.restante||o.quantidade>=99||cot.moedas<o.preco)return {situacao:"conflito"};}
  else if(!cot.podeForjar)return {situacao:"conflito"};
  try{
   if(await ler())return {situacao:"pendente"};
   const i:IntencaoOficinaOficialWilddraw={v:1,conta:op.conta,acao:"executar",pedido:{idOperacao:id(),versao:cot.versao,dia:cot.dia,revisaoBase:cot.revisaoCarteira,...acao}};
   if(!intencaoOficinaOficialValida(i,op.conta)||!await op.repo.reservar(i))return {situacao:"falha_local"};return executar(i);
  }catch{return {situacao:"falha_local"};}
 }
 async function retomar(abandonar=false):Promise<ResultadoOficinaWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  try{const i=await ler();if(!i)return {situacao:"vazia"};if(abandonar&&i.acao!=="abandonar"&&!await op.repo.marcarAbandono(i))return {situacao:"falha_local"};return executar(i);}catch{return {situacao:"falha_local"};}
 }
 return {ler:()=>serial(ler),pedir:(c:unknown,a:AcaoOficinaWilddraw)=>serial(()=>pedir(c,a)),retomar:()=>serial(()=>retomar()),abandonar:()=>serial(()=>retomar(true))};
}