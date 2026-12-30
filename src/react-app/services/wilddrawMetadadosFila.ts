import {metadadosIguaisWilddraw as igual,projetarChavesMetadadosWilddraw,type MetadadosPortateisWilddraw as M} from "../components/games/jogos/limiar/metadadosPortateisWilddraw.ts";
import {conciliarMetadadosWilddraw,resolverMetadadosWilddraw} from "../components/games/jogos/limiar/conciliarMetadadosWilddraw.ts";
import {validarVisaoMetadadosWilddraw,type TransporteMetadadosWilddraw,type VisaoMetadadosWilddraw,type OperacaoMetadadosWilddraw} from "./wilddrawMetadadosTransporte.ts";
export type RegistroMetadadosWilddraw={v:1;conta:number;seq:number;base:VisaoMetadadosWilddraw|null;pendente:OperacaoMetadadosWilddraw|null};
export type RepositorioMetadadosWilddraw={ler:(c:number)=>Promise<unknown>;trocar:(c:number,seq:number,r:RegistroMetadadosWilddraw)=>Promise<boolean>};
export type SituacaoMetadadosWilddraw={situacao:"sincronizado"|"pendente"|"conflito"|"indisponivel";revisao?:number;atual?:VisaoMetadadosWilddraw};
const inteiro=(v:unknown,min=0):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
async function validarRegistro(conta:number,v:unknown):Promise<RegistroMetadadosWilddraw>{
 if(!obj(v)||Object.keys(v).length!==5||v.v!==1||v.conta!==conta||!inteiro(v.seq,1))throw Error("Fila de metadados protegida.");
 const base=v.base===null?null:await validarVisaoMetadadosWilddraw(conta,v.base);let pendente:OperacaoMetadadosWilddraw|null=null;
 if(v.pendente!==null){const p=v.pendente;if(!obj(p)||Object.keys(p).length!==3||!uuid(p.idOperacao)||!base||p.revisaoBase!==base.revisao)throw Error("Fila inválida.");const {snapshot}=await projetarChavesMetadadosWilddraw(conta,p.snapshot);pendente={idOperacao:p.idOperacao,revisaoBase:base.revisao,snapshot};}
 return {v:1,conta,seq:v.seq,base,pendente};
}
export function criarFilaMetadadosWilddraw(op:{conta:number;repo:RepositorioMetadadosWilddraw;api:TransporteMetadadosWilddraw;capturar:()=>Promise<M>;aplicar:(alvo:M,esperado:M)=>Promise<boolean>;novoAparelho:(local:M)=>Promise<boolean>;ativo:()=>boolean;id?:()=>string}){
 const {conta,repo,api}=op;if(!inteiro(conta,1))throw Error("Conta inválida.");let fila:Promise<SituacaoMetadadosWilddraw>=Promise.resolve({situacao:"pendente"});
 async function gravar(r:RegistroMetadadosWilddraw,patch:Partial<RegistroMetadadosWilddraw>){
  const n={...r,...patch,v:1 as const,conta,seq:r.seq+1};if(!op.ativo()||!await repo.trocar(conta,r.seq,n))throw Error("Outra aba alterou o save.");return n;
 }
 async function executar(escolha?:{revisao:number;usar:"local"|"remoto"}):Promise<SituacaoMetadadosWilddraw>{
  if(!op.ativo())return {situacao:"pendente"};
  try{
   const bruto=await repo.ler(conta);let r=bruto==null?{v:1 as const,conta,seq:0,base:null,pendente:null}:await validarRegistro(conta,bruto);
   let remoto=await api.ler();if(!op.ativo())return {situacao:"pendente"};
   // Recibo perdido: a mesma operação é reenviada somente se sua base ainda é a versão atual.
   if(r.pendente){const p=r.pendente;
    if(remoto.revisao===p.revisaoBase+1&&igual(remoto.snapshot,p.snapshot))r=await gravar(r,{base:remoto,pendente:null});
    else if(remoto.revisao===p.revisaoBase&&igual(remoto.snapshot,r.base?.snapshot)){
     const resp=await api.salvar(p);if(!op.ativo())return {situacao:"pendente"};remoto=resp.atual;
     if(resp.situacao==="salvo"&&igual(remoto.snapshot,p.snapshot))r=await gravar(r,{base:remoto,pendente:null});
     else r=await gravar(r,{pendente:null});
    }else r=await gravar(r,{pendente:null});
   }
   const local=await op.capturar();if(!op.ativo())return {situacao:"pendente"};
   let alvo:M|null=local;
   if(remoto.snapshot){
    if(escolha){if(escolha.revisao!==remoto.revisao)return {situacao:"conflito",atual:remoto};alvo=resolverMetadadosWilddraw(local,remoto.snapshot,escolha.usar);}
    else alvo=conciliarMetadadosWilddraw(r.base?.snapshot??null,local,remoto.snapshot,!r.base&&await op.novoAparelho(local));
   }else if(r.base?.snapshot)return {situacao:"conflito",atual:remoto};
   if(!alvo)return {situacao:"conflito",atual:remoto};
   await projetarChavesMetadadosWilddraw(conta,alvo);
   if(!op.ativo())return {situacao:"pendente"};
   if(!igual(local,alvo)&&!await op.aplicar(alvo,local))return {situacao:"pendente"};
   if(!op.ativo())return {situacao:"pendente"};
   if(igual(remoto.snapshot,alvo)){if(r.base?.revisao!==remoto.revisao||!igual(r.base?.snapshot,remoto.snapshot))await gravar(r,{base:remoto,pendente:null});return {situacao:"sincronizado",revisao:remoto.revisao};}
   const pendente={idOperacao:(op.id??(()=>crypto.randomUUID()))(),revisaoBase:remoto.revisao,snapshot:alvo};
   r=await gravar(r,{base:remoto,pendente});const res=await api.salvar(pendente);if(!op.ativo())return {situacao:"pendente"};
   if(res.situacao!=="salvo"||!igual(res.atual.snapshot,alvo)){await gravar(r,{pendente:null});return {situacao:"conflito",atual:res.atual};}
   await gravar(r,{base:res.atual,pendente:null});return {situacao:"sincronizado",revisao:res.atual.revisao};
  }catch{return {situacao:"pendente"};}
 }
 function serial(e?:{revisao:number;usar:"local"|"remoto"}){fila=fila.then(()=>executar(e),()=>executar(e));return fila;}
 return {sincronizar:()=>serial(),resolver:(revisao:number,usar:"local"|"remoto")=>serial({revisao,usar})};
}
const BANCO="nord-games-wilddraw-metadados-v1",TABELA="contas";
function abrir():Promise<IDBDatabase>{return new Promise((res,rej)=>{const r=indexedDB.open(BANCO,1);let bloqueado=false;r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});r.onerror=()=>rej(r.error);r.onblocked=()=>{bloqueado=true;rej(Error("Banco bloqueado."));};r.onsuccess=()=>{if(bloqueado)r.result.close();else res(r.result);};});}
export const repositorioMetadadosWilddraw:RepositorioMetadadosWilddraw={
 async ler(c){const db=await abrir();try{return await new Promise((res,rej)=>{const t=db.transaction(TABELA,"readonly"),q=t.objectStore(TABELA).get(c);t.onabort=()=>rej(t.error);t.oncomplete=()=>res(q.result??null);});}finally{db.close();}},
 async trocar(c,seq,r){if(r.conta!==c||r.seq!==seq+1)return false;await validarRegistro(c,r);const db=await abrir();try{return await new Promise<boolean>((res,rej)=>{const t=db.transaction(TABELA,"readwrite"),store=t.objectStore(TABELA),q=store.get(c);let ok=false;t.onabort=()=>rej(t.error);t.oncomplete=()=>res(ok);q.onsuccess=()=>{if((q.result?.seq??0)!==seq)return;store.put(r);ok=true;};});}finally{db.close();}}
};