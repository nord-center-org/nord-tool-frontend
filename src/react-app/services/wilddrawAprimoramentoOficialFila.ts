import {validarPedidoAprimoramentoOficial,validarCotacaoAprimoramentoOficial,validarReciboAprimoramentoOficial,precoAprimoramentoOficial,validarAcaoAprimoramentoOficial,type PedidoAprimoramentoOficial,type AcaoAprimoramentoOficial,type ReciboAprimoramentoOficial} from "./wilddrawAprimoramentoOficialContrato.ts";

export type IntencaoAprimoramentoOficialWilddraw={v:1;conta:number;pedido:PedidoAprimoramentoOficial;acao:"executar"|"abandonar";ficha:string;preco:number;moedas:number;diamantes:number;gemas:number|null};
export type RepoIntencaoAprimoramentoOficialWilddraw={ler:(conta:number)=>Promise<unknown>;reservar:(i:IntencaoAprimoramentoOficialWilddraw)=>Promise<boolean>;marcarAbandono:(i:IntencaoAprimoramentoOficialWilddraw)=>Promise<boolean>;limpar:(conta:number,p:PedidoAprimoramentoOficial)=>Promise<boolean>};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const nat=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
export function intencaoAprimoramentoOficialValida(v:unknown,c:number):v is IntencaoAprimoramentoOficialWilddraw{
 return obj(v)&&Object.keys(v).length===9&&v.v===1&&nat(c)&&c>0&&v.conta===c&&validarPedidoAprimoramentoOficial(v.pedido)&&(v.acao==="executar"||v.acao==="abandonar")&&typeof v.ficha==="string"&&nat(v.preco)&&v.preco===precoAprimoramentoOficial(v.ficha,v.pedido,v.pedido.nivelBase)&&nat(v.moedas)&&nat(v.diamantes)&&(v.pedido.encaixe===-1?v.gemas===null:nat(v.gemas)&&v.gemas<=98);
}
export function mesmoPedidoAprimoramentoOficial(a:PedidoAprimoramentoOficial,b:PedidoAprimoramentoOficial){return a.idOperacao===b.idOperacao&&a.versao===b.versao&&a.moeda===b.moeda&&a.encaixe===b.encaixe&&a.efeito===b.efeito&&a.item===b.item&&a.nivelBase===b.nivelBase&&a.revisaoBase===b.revisaoBase;}
const BANCO="nord-wilddraw-aprimoramento-oficial-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
 r.onblocked=()=>{bloqueado=true;reject(Error("Aprimoramento bloqueada."));};r.onerror=()=>reject(r.error??Error("Aprimoramento indisponivel."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(c:number,f:(r:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(c);let ok=false;
 q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Pedido nao gravado."));
 });}finally{db.close();}}
export const repositorioAprimoramentoOficialWilddraw:RepoIntencaoAprimoramentoOficialWilddraw={
 async ler(c){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(TABELA),q=t.objectStore(TABELA).get(c);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(i){if(!intencaoAprimoramentoOficialValida(i,i.conta)||i.acao!=="executar")return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(r!==undefined)return false;s.add(i);return true;});},
 marcarAbandono(i){if(!intencaoAprimoramentoOficialValida(i,i.conta))return Promise.resolve(false);return alterar(i.conta,(r,s)=>{if(!intencaoAprimoramentoOficialValida(r,i.conta)||!mesmoPedidoAprimoramentoOficial(r.pedido,i.pedido))return false;s.put({...r,acao:"abandonar"});return true;});},
 limpar(c,p){return alterar(c,(r,s)=>{if(!intencaoAprimoramentoOficialValida(r,c)||!mesmoPedidoAprimoramentoOficial(r.pedido,p))return false;s.delete(c);return true;});},
};
type Api={
 cotacaoAprimoramento:(s?:AbortSignal)=>Promise<unknown>;
 reciboAprimoramento:(id:string,s?:AbortSignal)=>Promise<unknown>;
 executarAprimoramento:(p:PedidoAprimoramentoOficial,s?:AbortSignal)=>Promise<unknown>;
 abandonarAprimoramento:(p:PedidoAprimoramentoOficial,s?:AbortSignal)=>Promise<unknown>;
};
export type ResultadoAprimoramentoWilddraw={situacao:"executada";recibo:ReciboAprimoramentoOficial}|{situacao:"abandonada"|"vazia"|"pendente"|"falha_local"|"sessao"|"conflito"};
/** O UUID permanece na fila mesmo sem resposta. Somente recibo terminal validado o remove. */
export function criarFilaAprimoramentoWilddraw(op:{conta:number;repo:RepoIntencaoAprimoramentoOficialWilddraw;api:Api;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 if(!Number.isSafeInteger(op.conta)||op.conta<1)throw Error("Conta invalida.");
 const id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(15000);let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const v=await op.repo.ler(op.conta);if(v===null||v===undefined)return null;if(!intencaoAprimoramentoOficialValida(v,op.conta))throw Error("Intencao corrompida; preservada.");return v;}
 async function finalizar(i:IntencaoAprimoramentoOficialWilddraw,r:ReciboAprimoramentoOficial):Promise<ResultadoAprimoramentoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  if(!r.abandonada&&(r.ficha!==i.ficha||r.preco!==i.preco||r.gemas!==i.gemas||r.moedas!==i.moedas||r.diamantes!==i.diamantes))return {situacao:"conflito"}; if(!await op.repo.limpar(op.conta,i.pedido))return {situacao:"conflito"};return r.abandonada?{situacao:"abandonada"}:{situacao:"executada",recibo:r};
 }
 async function executar(i:IntencaoAprimoramentoOficialWilddraw):Promise<ResultadoAprimoramentoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};const p=i.pedido;
  try{
   const anterior=await op.api.reciboAprimoramento(p.idOperacao,prazo());if(!op.sessaoAtiva())return {situacao:"sessao"};
   if(anterior!==null){const r=validarReciboAprimoramentoOficial(anterior,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};}
   const atual=await ler();if(!atual||!mesmoPedidoAprimoramentoOficial(atual.pedido,p))return {situacao:"conflito"};
   if(!op.sessaoAtiva())return {situacao:"sessao"};
   const bruto=atual.acao==="abandonar"?await op.api.abandonarAprimoramento(p,prazo()):await op.api.executarAprimoramento(p,prazo());
   const r=validarReciboAprimoramentoOficial(bruto,p.idOperacao,p);return r?await finalizar(i,r):{situacao:"conflito"};
  }catch{return {situacao:op.sessaoAtiva()?"pendente":"sessao"};}
 }
 async function pedir(c:unknown,acao:AcaoAprimoramentoOficial):Promise<ResultadoAprimoramentoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  const cot=validarCotacaoAprimoramentoOficial(c);
  if(!cot||!cot.liberada||!validarAcaoAprimoramentoOficial(acao))return {situacao:"conflito"};
  const o=cot.itens.find(i=>i.item===acao.item);
  if(!o||!o.disponivel)return {situacao:"conflito"};
  const preco=precoAprimoramentoOficial(o.ficha,acao,o.nivel);
  if(preco===undefined||(acao.encaixe===-1?o.encanto===acao.efeito:o.gemas[acao.encaixe]===acao.efeito))return {situacao:"conflito"};
  const gemas=acao.moeda==="GEMA"?cot.estoque[acao.efeito as keyof typeof cot.estoque]-1:null;
  if(gemas!==null&&gemas<0||acao.moeda==="MOEDAS"&&cot.moedas<preco||acao.moeda==="DIAMANTES"&&cot.diamantes<preco)return {situacao:"conflito"};
  try{
   if(await ler())return {situacao:"pendente"};
   const i:IntencaoAprimoramentoOficialWilddraw={v:1,conta:op.conta,acao:"executar",pedido:{idOperacao:id(),versao:cot.versao,revisaoBase:cot.revisaoCarteira,nivelBase:o.nivel,item:acao.item,encaixe:acao.encaixe,efeito:acao.efeito,moeda:acao.moeda},ficha:o.ficha,preco,moedas:cot.moedas-(acao.moeda==="MOEDAS"?preco:0),diamantes:cot.diamantes-(acao.moeda==="DIAMANTES"?preco:0),gemas};
   if(!intencaoAprimoramentoOficialValida(i,op.conta)||!await op.repo.reservar(i))return {situacao:"falha_local"};return executar(i);
  }catch{return {situacao:"falha_local"};}
 }
 async function retomar(abandonar=false):Promise<ResultadoAprimoramentoWilddraw>{
  if(!op.sessaoAtiva())return {situacao:"sessao"};
  try{const i=await ler();if(!i)return {situacao:"vazia"};if(abandonar&&i.acao!=="abandonar"&&!await op.repo.marcarAbandono(i))return {situacao:"falha_local"};return executar(i);}catch{return {situacao:"falha_local"};}
 }
 return {ler:()=>serial(ler),pedir:(c:unknown,a:AcaoAprimoramentoOficial)=>serial(()=>pedir(c,a)),retomar:()=>serial(()=>retomar()),abandonar:()=>serial(()=>retomar(true))};
}