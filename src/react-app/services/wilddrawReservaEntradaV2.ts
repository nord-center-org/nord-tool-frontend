/** Só a intenção idempotente de pedir lease fica no IDB; não guarda token,
 * saldo, inventário, snapshot nem autoridade para jogar. */
export type ReservaEntradaV2Wilddraw={conta:number;idOperacao:string;revisaoBase:number;capitulo:number;transferir:boolean;partida:string|null};
export type RepoReservaEntradaV2Wilddraw={
 ler:(conta:number)=>Promise<ReservaEntradaV2Wilddraw|null>;
 reservar:(v:ReservaEntradaV2Wilddraw)=>Promise<ReservaEntradaV2Wilddraw|null>;
 limpar:(conta:number,idOperacao:string)=>Promise<boolean>;
};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
export function reservaEntradaV2Valida(v:unknown,conta:number):v is ReservaEntradaV2Wilddraw{
 return obj(v)&&Object.keys(v).length===6&&v.conta===conta&&int(conta,1)&&uuid(v.idOperacao)&&int(v.revisaoBase)&&int(v.capitulo,1,1_000_000)&&typeof v.transferir==="boolean"&&(v.partida===null||uuid(v.partida))&&(!v.transferir||v.partida!==null);
}
export function mesmaIntencaoEntradaV2(a:ReservaEntradaV2Wilddraw,b:ReservaEntradaV2Wilddraw){
 return a.conta===b.conta&&a.capitulo===b.capitulo&&a.transferir===b.transferir&&a.partida===b.partida;
}
const BANCO="nord-wilddraw-reserva-entrada-v2",TABELA="contas";
async function abrir():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 const r=indexedDB.open(BANCO,1);let bloqueado=false;
 r.onupgradeneeded=()=>r.result.createObjectStore(TABELA,{keyPath:"conta"});
 r.onblocked=()=>{bloqueado=true;reject(Error("Reserva bloqueada."));};
 r.onerror=()=>reject(r.error??Error("Reserva indisponível."));
 r.onsuccess=()=>{if(bloqueado)r.result.close();else resolve(r.result);};
});}
export const repositorioReservaEntradaV2Wilddraw:RepoReservaEntradaV2Wilddraw={
 async ler(conta){const db=await abrir();try{return await new Promise((resolve,reject)=>{
  const t=db.transaction(TABELA,"readonly"),q=t.objectStore(TABELA).get(conta);
  t.oncomplete=()=>{const r=q.result;if(r===undefined)resolve(null);else if(reservaEntradaV2Valida(r,conta))resolve(r);else reject(Error("Reserva corrompida; preservada."));};
  t.onabort=()=>reject(t.error??Error("Leitura interrompida."));
 });}finally{db.close();}},
 async reservar(v){if(!reservaEntradaV2Valida(v,v.conta))return null;const db=await abrir();try{return await new Promise((resolve,reject)=>{
  const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(v.conta);let ret:ReservaEntradaV2Wilddraw|null=null;
  q.onsuccess=()=>{const r=q.result;if(r===undefined){s.put(v);ret=v;}else if(reservaEntradaV2Valida(r,v.conta)&&mesmaIntencaoEntradaV2(r,v)){ret=r;}};
  t.oncomplete=()=>resolve(ret);t.onabort=()=>reject(t.error??Error("Reserva interrompida."));
 });}finally{db.close();}},
 async limpar(conta,idOperacao){const db=await abrir();try{return await new Promise((resolve,reject)=>{
  const t=db.transaction(TABELA,"readwrite"),s=t.objectStore(TABELA),q=s.get(conta);let ok=false;
  q.onsuccess=()=>{const r=q.result;if(reservaEntradaV2Valida(r,conta)&&r.idOperacao===idOperacao){s.delete(conta);ok=true;}};
  t.oncomplete=()=>resolve(ok);t.onabort=()=>reject(t.error??Error("Reserva não removida."));
 });}finally{db.close();}},
};
