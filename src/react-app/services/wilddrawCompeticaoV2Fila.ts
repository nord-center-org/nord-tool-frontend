import {validarPrefixoCompeticaoV2,iguaisQuadrosCompeticaoV2,estendeQuadrosCompeticaoV2,type PrefixoCompeticaoV2,type PrefixoRemotoCompeticaoV2,type PedidoPrefixoCompeticaoV2,type criarTransporteCompeticaoV2} from "./wilddrawCompeticaoV2Transporte.ts";
import type {ReservaCompetitivaServidorWilddraw} from "../components/games/jogos/limiar/competicaoWilddraw.ts";
export type PendenteCompeticaoV2={chave:string;conta:number;tentativa:string;particao:string;pedido:PedidoPrefixoCompeticaoV2};
export type RepoCompeticaoV2={ler:(chave:string)=>Promise<unknown>;reservar:(p:PendenteCompeticaoV2)=>Promise<boolean>;limpar:(chave:string,op:string)=>Promise<boolean>};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const banco="nord-wilddraw-competicao-v2",tabela="prefixos";
function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(banco,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(tabela,{keyPath:"chave"});
 r.onblocked=()=>{bloqueado=true;reject(Error("Banco bloqueado."));};r.onerror=()=>reject(r.error);r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
async function alterar(k:string,f:(v:unknown,s:IDBObjectStore)=>boolean){const db=await abrir();try{return await new Promise<boolean>((resolve,reject)=>{
 const t=db.transaction(tabela,"readwrite"),s=t.objectStore(tabela),q=s.get(k);let ok=false;
 q.onsuccess=()=>{ok=f(q.result,s);};t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Checkpoint nao gravado."));
 });}finally{db.close();}}
export const repositorioCompeticaoV2:RepoCompeticaoV2={
 async ler(k){const db=await abrir();try{return await new Promise((resolve,reject)=>{const t=db.transaction(tabela),q=t.objectStore(tabela).get(k);t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error);});}finally{db.close();}},
 reservar(p){return alterar(p.chave,(v,s)=>{if(v!==undefined)return false;s.add(p);return true;});},
 limpar(k,op){return alterar(k,(v,s)=>{if(!obj(v)||!obj(v.pedido)||v.pedido.idOperacao!==op)return false;s.delete(k);return true;});},
};
type Api=Pick<ReturnType<typeof criarTransporteCompeticaoV2>,"prefixo"|"guardar"|"finalizar">;
const igual=(a:PrefixoCompeticaoV2,b:PrefixoCompeticaoV2)=>a.ticks===b.ticks&&a.terminou===b.terminou&&iguaisQuadrosCompeticaoV2(a.quadros,b.quadros);
export function criarCoordenadorCompeticaoV2(op:{conta:number;reserva:ReservaCompetitivaServidorWilddraw;api:Api;repo:RepoCompeticaoV2;sessaoAtiva:()=>boolean;novoId?:()=>string}){
 const r=op.reserva,k=JSON.stringify([op.conta,r.idTentativa]),id=op.novoId??(()=>crypto.randomUUID()),prazo=()=>AbortSignal.timeout(15000);
 if(r.idUsuario!==op.conta||r.situacao!=="ativa")throw Error("Reserva invalida.");
 let remoto:PrefixoRemotoCompeticaoV2|null=null,aberto=false,bloqueado=false,fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 function ativa(){return op.sessaoAtiva()&&!bloqueado;}
 async function ler():Promise<PendenteCompeticaoV2|null>{
  const x=await op.repo.ler(k);if(x===null||x===undefined)return null;
  if(!obj(x)||x.chave!==k||x.conta!==op.conta||x.tentativa!==r.idTentativa||x.particao!==r.particao||!obj(x.pedido)||!uuid(x.pedido.idOperacao)||!Number.isSafeInteger(x.pedido.revisaoBase)||Number(x.pedido.revisaoBase)<0||!validarPrefixoCompeticaoV2(x.pedido.prefixo))throw Error("Prova local invalida; preservada.");
  return x as PendenteCompeticaoV2;
 }
 async function recuperar(p:PendenteCompeticaoV2):Promise<boolean>{
  if(!ativa())return false;
  const q=await op.api.prefixo(r.idTentativa,prazo());if(!ativa())return false;
  if(q&&igual(q,p.pedido.prefixo)){
   remoto=q;return op.repo.limpar(k,p.pedido.idOperacao);
  }
  if(q&&!p.pedido.prefixo.terminou&&q.ticks>p.pedido.prefixo.ticks&&estendeQuadrosCompeticaoV2(p.pedido.prefixo.quadros,q.quadros)){
   remoto=q;return op.repo.limpar(k,p.pedido.idOperacao);
  }
  if((q?.revisao??0)!==p.pedido.revisaoBase||q&&(q.terminou||!estendeQuadrosCompeticaoV2(q.quadros,p.pedido.prefixo.quadros))){bloqueado=true;return false;}
  const resposta=await op.api.guardar(r.idTentativa,p.pedido,prazo());if(!ativa())return false;
  remoto=resposta;return op.repo.limpar(k,p.pedido.idOperacao);
 }
 async function abrirSessao(){
  if(!ativa())throw Error("Sessao alterada.");
  const p=await ler();
  if(p){if(!await recuperar(p))throw Error("Outro aparelho alterou o replay. Prova preservada.");}
  else remoto=await op.api.prefixo(r.idTentativa,prazo());
  if(!ativa())throw Error("Sessao alterada.");aberto=true;
  return remoto?{quadros:remoto.quadros,ticks:remoto.ticks,terminou:remoto.terminou}:undefined;
 }
 async function guardar(p:PrefixoCompeticaoV2):Promise<boolean>{
  if(!aberto||!ativa()||!validarPrefixoCompeticaoV2(p))return false;
  try{
   const pendente=await ler();if(pendente){
    if(!igual(pendente.pedido.prefixo,p)||!await recuperar(pendente))return false;
    // Se a prova remota avancou em outro aparelho, nao continue com estado antigo.
    if(!remoto||!igual(remoto,p)){bloqueado=true;return false;}return true;
   }
   if(remoto&&igual(remoto,p))return true;
   if(remoto&&(remoto.terminou||!estendeQuadrosCompeticaoV2(remoto.quadros,p.quadros))){bloqueado=true;return false;}
   const x:PendenteCompeticaoV2={chave:k,conta:op.conta,tentativa:r.idTentativa,particao:r.particao,pedido:{idOperacao:id(),revisaoBase:remoto?.revisao??0,prefixo:structuredClone(p)}};
   if(!await op.repo.reservar(x))return false;
   if(!await recuperar(x))return false;
   if(!remoto||!igual(remoto,p)){bloqueado=true;return false;}return true;
  }catch{return false;}
 }
 async function finalizar(){
  if(!aberto||!ativa())throw Error("Sessao alterada.");
  const p=await ler();if(p&&!await recuperar(p))throw Error("Checkpoint ainda pendente.");
  if(!remoto?.terminou)throw Error("Replay ainda incompleto.");
  const resp=await op.api.finalizar(r.idTentativa,r.particao,remoto.quadros,prazo());
  if(!ativa())throw Error("Sessao alterada.");return resp;
 }
 return {abrir:()=>serial(abrirSessao),guardar:(p:PrefixoCompeticaoV2)=>serial(()=>guardar(p)),finalizar:()=>serial(finalizar),podeAvancar:()=>aberto&&ativa(),conflito:()=>bloqueado};
}
