/** Transporte privado do save Wilddraw; mantém conflito estruturado e nunca usa conta no corpo.
 * A API V1 está desabilitada por padrão. Não habilita economia, ranking nem sincronização automática. */
export type VisaoSaveWilddraw={revisao:number;schema:number;snapshot:unknown;atualizado:string|null;ocupada:boolean};
export type LeaseSaveWilddraw=
 |{situacao:"ativa";idLease:string;epoch:number;expiraEm:string;atual:VisaoSaveWilddraw}
 |{situacao:"ocupada"|"conflito_revisao"|"lease_perdido";idLease:null;epoch:null;expiraEm:null;atual:VisaoSaveWilddraw};
export type LiberacaoSaveWilddraw={situacao:"liberada"|"lease_perdido";idLease:null;epoch:null;expiraEm:null;atual:VisaoSaveWilddraw};
export type ResultadoSaveWilddraw=
 |{situacao:"salvo";revisaoAplicada:number;idempotente:boolean;leaseVigente:boolean;atual:VisaoSaveWilddraw}
 |{situacao:"lease_perdido"|"conflito_revisao"|"schema_incompativel";revisaoAplicada:null;idempotente:false;leaseVigente:boolean;atual:VisaoSaveWilddraw};
export type CredencialSaveWilddraw={conta:number;token:string};
export type OperacaoSaveWilddraw={idOperacao:string;revisaoBase:number;schema:number;idLease:string;epoch:number;snapshot:unknown};
export class ErroTransporteSaveWilddraw extends Error{
 readonly motivo:"sessao"|"indisponivel"|"http"|"resposta";
 readonly status?:number;
 constructor(motivo:"sessao"|"indisponivel"|"http"|"resposta",status?:number){
  super(motivo==="sessao"?"A sessão do Wilddraw mudou.":motivo==="indisponivel"?"A sincronização ainda não está disponível.":motivo==="resposta"?"Resposta inválida do save.":"Não foi possível sincronizar o save.");
  this.name="ErroTransporteSaveWilddraw";this.motivo=motivo;this.status=status;
 }
}
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const inteiro=(x:unknown,min=0):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=min;
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const data=(x:unknown):x is string=>typeof x==="string"&&Number.isFinite(Date.parse(x));
function visao(x:unknown):VisaoSaveWilddraw|null{
 if(!obj(x)||!inteiro(x.revisao)||!inteiro(x.schema,1)||typeof x.ocupada!=="boolean"||!Object.hasOwn(x,"snapshot"))return null;
 if(x.revisao===0?(x.snapshot!==null||x.atualizado!==null):(!obj(x.snapshot)||!data(x.atualizado)))return null;
 return {revisao:x.revisao,schema:x.schema,snapshot:x.snapshot,atualizado:x.atualizado as string|null,ocupada:x.ocupada};
}
function lease(x:unknown):LeaseSaveWilddraw|null{
 if(!obj(x))return null;const atual=visao(x.atual);if(!atual)return null;
 if(x.situacao==="ativa"&&uuid(x.idLease)&&inteiro(x.epoch,1)&&data(x.expiraEm)&&atual.ocupada)
  return {situacao:"ativa",idLease:x.idLease,epoch:x.epoch,expiraEm:x.expiraEm,atual};
 if((x.situacao==="ocupada"||x.situacao==="conflito_revisao"||x.situacao==="lease_perdido")&&x.idLease===null&&x.epoch===null&&x.expiraEm===null)
  return {situacao:x.situacao,idLease:null,epoch:null,expiraEm:null,atual};
 return null;
}
function liberacao(x:unknown):LiberacaoSaveWilddraw|null{
 if(!obj(x)||(x.situacao!=="liberada"&&x.situacao!=="lease_perdido")||x.idLease!==null||x.epoch!==null||x.expiraEm!==null)return null;
 const atual=visao(x.atual);if(!atual||x.situacao==="liberada"&&atual.ocupada)return null;
 return {situacao:x.situacao,idLease:null,epoch:null,expiraEm:null,atual};
}
function resultado(x:unknown):ResultadoSaveWilddraw|null{
 if(!obj(x))return null;const atual=visao(x.atual);if(!atual||typeof x.leaseVigente!=="boolean")return null;
 if(x.situacao==="salvo"&&inteiro(x.revisaoAplicada,1)&&x.revisaoAplicada<=atual.revisao&&typeof x.idempotente==="boolean")
  return {situacao:"salvo",revisaoAplicada:x.revisaoAplicada,idempotente:x.idempotente,leaseVigente:x.leaseVigente,atual};
 if((x.situacao==="lease_perdido"||x.situacao==="conflito_revisao"||x.situacao==="schema_incompativel")&&x.revisaoAplicada===null&&x.idempotente===false)
  return {situacao:x.situacao,revisaoAplicada:null,idempotente:false,leaseVigente:x.leaseVigente,atual};
 return null;
}
export function criarTransporteSaveWilddraw(op:{base:string;conta:number;credencial:()=>CredencialSaveWilddraw|null;fetcher?:typeof fetch;aoExpirar?:()=>void}){
 const fetcher=op.fetcher??globalThis.fetch.bind(globalThis),raiz=op.base.replace(/\/+$/,"")+"/games/wilddraw-save";
 function sessao(){
  const c=op.credencial();
  if(!inteiro(op.conta,1)||!c||c.conta!==op.conta||!c.token)throw new ErroTransporteSaveWilddraw("sessao");
  return c;
 }
 async function req<T>(caminho:string,metodo:string,parse:(v:unknown)=>T|null,dados?:unknown,signal?:AbortSignal,conflito=false):Promise<T>{
  const c=sessao(),headers=new Headers({Authorization:"Bearer "+c.token,Accept:"application/json"});
  if(dados!==undefined)headers.set("Content-Type","application/json");
  const r=await fetcher(raiz+caminho,{method:metodo,headers,cache:"no-store",redirect:"error",signal,
   ...(dados===undefined?{}:{body:JSON.stringify(dados)})});
  // Não entregue uma resposta de A à UI de B, nem encerre a sessão nova por resposta atrasada.
  sessao();
  if(r.status===401){op.aoExpirar?.();throw new ErroTransporteSaveWilddraw("sessao",401);}
  if(r.status===404||r.status===503)throw new ErroTransporteSaveWilddraw("indisponivel",r.status);
  if(!r.ok&&!(conflito&&r.status===409))throw new ErroTransporteSaveWilddraw("http",r.status);
  const j:unknown=await r.json().catch(()=>null);sessao();
  if(!obj(j)||j.nrStatus!==r.status||!Object.hasOwn(j,"body"))throw new ErroTransporteSaveWilddraw("resposta",r.status);
  const v=parse(j.body);
  if(!v)throw new ErroTransporteSaveWilddraw("resposta",r.status);
  // 409 nunca é um grant ou save confirmado; um 200 de operação nunca é conflito.
  const registro:unknown=v;
  if(conflito&&(!obj(registro)||r.ok!==["ativa","salvo","liberada"].includes(String(registro.situacao))))throw new ErroTransporteSaveWilddraw("resposta",r.status);
  return v;
 }
 return {
  ler:(signal?:AbortSignal)=>req("", "GET",visao,undefined,signal),
  assumir:(idOperacao:string,revisaoBase:number,transferir:boolean,signal?:AbortSignal)=>
   req("/lease/assumir","POST",lease,{idOperacao,revisaoBase,transferir},signal,true),
  renovar:(idLease:string,epoch:number,signal?:AbortSignal)=>
   req("/lease/renovar","POST",lease,{idLease,epoch},signal,true),
  liberar:(idLease:string,epoch:number,signal?:AbortSignal)=>
   req("/lease/liberar","POST",liberacao,{idLease,epoch},signal,true),
  // Allowlist explícita: nem se um chamador passar objeto extra haverá id de conta no wire.
  salvar:(v:OperacaoSaveWilddraw,signal?:AbortSignal)=>
   req("","PUT",resultado,{idOperacao:v.idOperacao,revisaoBase:v.revisaoBase,schema:v.schema,idLease:v.idLease,epoch:v.epoch,snapshot:v.snapshot},signal,true),
 };
}
