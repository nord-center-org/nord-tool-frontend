import type {LiberacaoSaveWilddraw,LeaseSaveWilddraw,OperacaoSaveWilddraw,ResultadoSaveWilddraw,VisaoSaveWilddraw} from "./wilddrawSaveTransporte.ts";

/** Outbox por conta, complementar ao save local. Nunca restaura o motor nem concede
 * recompensas. A pendência é persistida antes de qualquer chamada de escrita remota. */
type Lease={idLease:string;epoch:number;expiraEm:string};
type Reserva={idOperacao:string;revisaoBase:number};
type Pendente={idOperacao:string;revisaoBase:number;schema:2;idLease:string;epoch:number;payload:string};
type Confirmado={revisao:number;payload:string|null};
export type RegistroFilaWilddraw={v:1;conta:number;seq:number;desejado:string|null;confirmado:Confirmado|null;reserva:Reserva|null;lease:Lease|null;pendente:Pendente|null;conflito:VisaoSaveWilddraw|null};
export type RepositorioFilaWilddraw={ler:(conta:number)=>Promise<unknown>;trocar:(conta:number,esperada:number,registro:RegistroFilaWilddraw)=>Promise<boolean>};
export type TransporteFilaWilddraw={ler:()=>Promise<VisaoSaveWilddraw>;assumir:(id:string,base:number,transferir:boolean)=>Promise<LeaseSaveWilddraw>;renovar:(id:string,epoch:number)=>Promise<LeaseSaveWilddraw>;liberar:(id:string,epoch:number)=>Promise<LiberacaoSaveWilddraw>;salvar:(r:OperacaoSaveWilddraw)=>Promise<ResultadoSaveWilddraw>};
export type StatusFilaWilddraw={situacao:"local"|"sincronizado"|"pendente"|"conflito"|"falha_local";revisao?:number;atual?:VisaoSaveWilddraw};
const LIMITE=1_000_000;
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const inteiro=(v:unknown,min=0):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
const data=(v:unknown):v is string=>typeof v==="string"&&Number.isFinite(Date.parse(v));
/** JSON estável para comparação da cópia original com a representação JSONB do servidor. */
export function canonizarSnapshotWilddraw(v:unknown):string{
 function ordenar(x:unknown,d:number):unknown{
  if(d>24)throw Error("Save profundo demais.");
  if(x===null||typeof x==="string"||typeof x==="boolean"||typeof x==="number"&&Number.isFinite(x))return x;
  if(Array.isArray(x))return x.map(y=>ordenar(y,d+1));
  if(!obj(x)||Object.getPrototypeOf(x)!==Object.prototype&&Object.getPrototypeOf(x)!==null)throw Error("Save inválido.");
  const novo:Record<string,unknown>=Object.create(null);
  for(const k of Object.keys(x).sort()){
   if(["__proto__","constructor","prototype"].includes(k))throw Error("Save inválido.");
   novo[k]=ordenar(x[k],d+1);
  }
  return novo;
 }
 if(!obj(v))throw Error("Snapshot inválido.");
 const texto=JSON.stringify(ordenar(v,0));if(new TextEncoder().encode(texto).length>LIMITE)throw Error("Snapshot excede o limite.");
 return texto;
}
const payload=(v:unknown):v is string=>{
 if(typeof v!=="string"||v.length>LIMITE)return false;
 try{return canonizarSnapshotWilddraw(JSON.parse(v))===v;}catch{return false;}
};
const registroLease=(v:unknown):v is Lease=>obj(v)&&uuid(v.idLease)&&inteiro(v.epoch,1)&&data(v.expiraEm);
const registroReserva=(v:unknown):v is Reserva=>obj(v)&&uuid(v.idOperacao)&&inteiro(v.revisaoBase);
const registroPendente=(v:unknown):v is Pendente=>obj(v)&&uuid(v.idOperacao)&&inteiro(v.revisaoBase)&&v.schema===2&&uuid(v.idLease)&&inteiro(v.epoch,1)&&payload(v.payload);
const visaoValida=(v:unknown):v is VisaoSaveWilddraw=>{
 if(!obj(v)||!inteiro(v.revisao)||!inteiro(v.schema,1)||typeof v.ocupada!=="boolean")return false;
 if(v.revisao===0)return v.snapshot===null&&v.atualizado===null;
 if(!data(v.atualizado))return false;
 try{canonizarSnapshotWilddraw(v.snapshot);return true;}catch{return false;}
};
export function registroFilaValido(v:unknown,conta:number):v is RegistroFilaWilddraw{
 if(!obj(v)||v.v!==1||v.conta!==conta||!inteiro(conta,1)||!inteiro(v.seq,1))return false;
 if(v.desejado!==null&&!payload(v.desejado))return false;
 if(v.confirmado!==null&&(!obj(v.confirmado)||!inteiro(v.confirmado.revisao)||(v.confirmado.revisao===0?v.confirmado.payload!==null:!payload(v.confirmado.payload))))return false;
 if(v.reserva!==null&&!registroReserva(v.reserva)||v.lease!==null&&!registroLease(v.lease)||v.pendente!==null&&!registroPendente(v.pendente)||v.conflito!==null&&!visaoValida(v.conflito))return false;
 if(v.reserva&&v.lease)return false;
 if(v.pendente&&(!v.lease||v.reserva||v.pendente.idLease!==v.lease.idLease||v.pendente.epoch!==v.lease.epoch||!v.confirmado||v.pendente.revisaoBase!==v.confirmado.revisao))return false;
 if(v.reserva&&(!v.confirmado||v.reserva.revisaoBase!==v.confirmado.revisao))return false;
 return true;
}
const cria=(conta:number):RegistroFilaWilddraw=>({v:1,conta,seq:0,desejado:null,confirmado:null,reserva:null,lease:null,pendente:null,conflito:null});
const textoRemoto=(v:VisaoSaveWilddraw)=>v.revisao===0?null:canonizarSnapshotWilddraw(v.snapshot);
const corresponde=(c:Confirmado,v:VisaoSaveWilddraw)=>c.revisao===v.revisao&&c.payload===textoRemoto(v)&&(v.revisao===0||v.schema===2);
const leaseDo=(v:Extract<LeaseSaveWilddraw,{situacao:"ativa"}>):Lease=>({idLease:v.idLease,epoch:v.epoch,expiraEm:v.expiraEm});

export function criarFilaSaveWilddraw(conta:number,repo:RepositorioFilaWilddraw,api:TransporteFilaWilddraw,novoId:()=>string=()=>crypto.randomUUID()){
 if(!inteiro(conta,1))throw Error("Conta inválida.");
 let fila:Promise<unknown>=Promise.resolve();
 const serial=<T>(f:()=>Promise<T>):Promise<T>=>{const p=fila.then(f,f);fila=p.catch(()=>{});return p;};
 async function ler(){const r=await repo.ler(conta);if(r===null||r===undefined)return cria(conta);if(!registroFilaValido(r,conta))throw Error("Fila corrompida; mantida.");return r;}
 async function gravar(r:RegistroFilaWilddraw,patch:Partial<RegistroFilaWilddraw>){
  const n={...r,...patch,v:1 as const,conta,seq:r.seq+1};
  if(!registroFilaValido(n,conta)||!await repo.trocar(conta,r.seq,n))throw Error("Outra aba alterou a fila; preservada.");
  return n;
 }
 async function conflito(r:RegistroFilaWilddraw,atual:VisaoSaveWilddraw):Promise<StatusFilaWilddraw>{
  await gravar(r,{conflito:atual});return {situacao:"conflito",atual};
 }
 /** O chamador lê seq ANTES da captura e só oferece snapshot após CAS do autosave local. */
 async function guardar(snapshot:unknown,esperada:number):Promise<StatusFilaWilddraw>{
  try{const p=canonizarSnapshotWilddraw(snapshot),r=await ler();
   if(!inteiro(esperada)||r.seq!==esperada)return {situacao:"falha_local"};
   if(r.desejado!==p)await gravar(r,{desejado:p});
   return r.conflito?{situacao:"conflito",atual:r.conflito}:{situacao:"local"};
  }catch{return {situacao:"falha_local"};}
 }
 async function sincronizar(garantirLease=false):Promise<StatusFilaWilddraw>{
  let r:RegistroFilaWilddraw;
  try{r=await ler();}catch{return {situacao:"falha_local"};}
  try{
   // Uma operação já entregue pode ter sido aplicada embora a resposta tenha caído.
   // Reenvio usa SEMPRE o mesmo id, base, lease, epoch e payload.
   if(r.conflito)return {situacao:"conflito",atual:r.conflito};
   if(!r.desejado&&!r.pendente)return {situacao:"local"};
   if(!r.confirmado){
    const atual=await api.ler();
    if(atual.revisao>0&&(atual.schema!==2||textoRemoto(atual)!==r.desejado))return await conflito(r,atual);
    r=await gravar(r,{confirmado:{revisao:atual.revisao,payload:textoRemoto(atual)}});
   }
   if(!garantirLease&&!r.pendente&&r.desejado===r.confirmado?.payload)return {situacao:"sincronizado",revisao:r.confirmado?.revisao};
   if(!r.pendente){
    if(r.lease){
     const a=await api.renovar(r.lease.idLease,r.lease.epoch);
     if(a.situacao!=="ativa"){
      if(a.situacao==="lease_perdido"&&!a.atual.ocupada&&r.confirmado&&corresponde(r.confirmado,a.atual)){
       await gravar(r,{lease:null});return {situacao:"pendente"};
      }
      return await conflito(r,a.atual);
     }
     if(!r.confirmado||!corresponde(r.confirmado,a.atual))return await conflito(r,a.atual);
     r=await gravar(r,{lease:leaseDo(a)});
    }else{
     if(!r.reserva)r=await gravar(r,{reserva:{idOperacao:novoId(),revisaoBase:r.confirmado!.revisao}});
     const reserva=r.reserva!;
     const a=await api.assumir(reserva.idOperacao,reserva.revisaoBase,false);
     if(a.situacao!=="ativa"){
      if(a.situacao==="lease_perdido"&&!a.atual.ocupada&&r.confirmado&&corresponde(r.confirmado,a.atual)){
       await gravar(r,{reserva:null});return {situacao:"pendente"};
      }
      return await conflito(r,a.atual);
     }
     if(!r.confirmado||!corresponde(r.confirmado,a.atual))return await conflito(r,a.atual);
     r=await gravar(r,{reserva:null,lease:leaseDo(a)});
    }
    if(!r.desejado||!r.lease||!r.confirmado)throw Error("Fila inconsistente.");
    if(r.desejado===r.confirmado.payload)return {situacao:"sincronizado",revisao:r.confirmado.revisao};
    r=await gravar(r,{pendente:{idOperacao:novoId(),revisaoBase:r.confirmado.revisao,schema:2,idLease:r.lease.idLease,epoch:r.lease.epoch,payload:r.desejado}});
   }
   const p=r.pendente!;
   const a=await api.salvar({idOperacao:p.idOperacao,revisaoBase:p.revisaoBase,schema:p.schema,idLease:p.idLease,epoch:p.epoch,snapshot:JSON.parse(p.payload)});
   if(a.situacao!=="salvo"){
    if(a.situacao==="lease_perdido"&&!a.atual.ocupada&&r.confirmado&&corresponde(r.confirmado,a.atual)){
     // O servidor comprovou que não aplicou esta operação e que a base não mudou.
     // Mantém a cópia local para uma futura tentativa com outro id, nunca toma lease alheia.
     await gravar(r,{lease:null,pendente:null});return {situacao:"pendente"};
    }
    return await conflito(r,a.atual);
   }
   if(a.revisaoAplicada!==p.revisaoBase+1||a.atual.revisao!==a.revisaoAplicada||a.atual.schema!==2||textoRemoto(a.atual)!==p.payload)return await conflito(r,a.atual);
   r=await gravar(r,{confirmado:{revisao:a.revisaoAplicada,payload:p.payload},pendente:null,lease:a.leaseVigente?r.lease:null});
   return {situacao:r.desejado===p.payload?"sincronizado":"pendente",revisao:a.revisaoAplicada};
  }catch{return {situacao:"pendente"};}
 }
 async function heartbeat():Promise<StatusFilaWilddraw>{
  try{
   const r=await ler();if(r.conflito)return {situacao:"conflito",atual:r.conflito};
   if(!r.lease)return {situacao:"local"};
   // Não renova/descarta a reserva antes de confirmar um PUT possivelmente aplicado.
   if(r.pendente)return {situacao:"pendente"};
   const a=await api.renovar(r.lease.idLease,r.lease.epoch);
   if(a.situacao==="lease_perdido"&&!a.atual.ocupada&&r.confirmado&&corresponde(r.confirmado,a.atual)){
    await gravar(r,{lease:null});return {situacao:"pendente"};
   }
   if(a.situacao!=="ativa"||!r.confirmado||!corresponde(r.confirmado,a.atual))return await conflito(r,a.atual);
   await gravar(r,{lease:leaseDo(a)});return {situacao:r.desejado===r.confirmado.payload?"sincronizado":"pendente",revisao:r.confirmado.revisao};
  }catch{return {situacao:"pendente"};}
 }
 /** Encerramento explícito: se houver envio pendente, conserva a operação para retry.
  * Nunca libera um lease de outro aparelho nem apaga a cópia local. */
 async function encerrar():Promise<StatusFilaWilddraw>{
  try{
   const r=await ler();if(r.conflito)return {situacao:"conflito",atual:r.conflito};
   if(r.pendente||r.reserva||r.desejado!==r.confirmado?.payload&&r.desejado!==null)return {situacao:"pendente"};
   if(!r.lease)return {situacao:"local",revisao:r.confirmado?.revisao};
   const a=await api.liberar(r.lease.idLease,r.lease.epoch);
   if(!r.confirmado||!corresponde(r.confirmado,a.atual)||a.atual.ocupada)return await conflito(r,a.atual);
   // liberada ou já expirada sem outro jogador e com a mesma revisão.
   await gravar(r,{lease:null});return {situacao:"sincronizado",revisao:r.confirmado.revisao};
  }catch{return {situacao:"pendente"};}
 }
 return {guardar:(s:unknown,esperada:number)=>serial(()=>guardar(s,esperada)),sincronizar:()=>serial(()=>sincronizar()),abrirSessao:()=>serial(()=>sincronizar(true)),heartbeat:()=>serial(heartbeat),encerrar:()=>serial(encerrar),ler:()=>serial(ler)};
}

const BANCO="nord-games-wilddraw-sync-v1",TABELA="contas";
async function abrirBanco():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open(BANCO,1);let bloqueado=false;
  r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
  r.onblocked=()=>{bloqueado=true;reject(Error("Fila bloqueada."));};
  r.onerror=()=>reject(r.error??Error("Fila indisponível."));
  r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
 });
}
/** Uma única linha técnica por conta, sem menu de slots. CAS na mesma transação IndexedDB. */
export const repositorioFilaSaveWilddraw:RepositorioFilaWilddraw={
 async ler(conta){
  const db=await abrirBanco();try{return await new Promise((resolve,reject)=>{
   const t=db.transaction(TABELA,"readonly"),q=t.objectStore(TABELA).get(conta);
   t.onabort=()=>reject(t.error??Error("Leitura interrompida."));t.oncomplete=()=>resolve(q.result??null);
  });}finally{db.close();}
 },
 async trocar(conta,esperada,registro){
  if(!registroFilaValido(registro,conta)||registro.seq!==esperada+1)return false;
  const db=await abrirBanco();try{return await new Promise<boolean>((resolve,reject)=>{
   const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(conta);let ok=false;
   t.onabort=()=>reject(t.error??Error("Gravação interrompida."));t.oncomplete=()=>resolve(ok);
   q.onsuccess=()=>{const r=q.result;if(r!==undefined&&!registroFilaValido(r,conta))return;if((r?.seq??0)!==esperada)return;ok=true;s.put(registro);};
  });}finally{db.close();}
 }
};
