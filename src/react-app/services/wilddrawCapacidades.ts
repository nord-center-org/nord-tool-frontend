const CHAVES=["save","campanha","versoes","emitir","loja","mercadores","oficina","descarte","reforco","forjaRegional","aprimoramento","reliquia","competicao"] as const;
export type CapacidadesWilddraw=Readonly<Record<typeof CHAVES[number],boolean>&{metadados?:boolean;comercio?:boolean}>;
type Credencial={conta:number;token:string};
type Opcoes={base:string;conta:number;credencial:()=>Credencial|null;fetcher?:typeof fetch;signal?:AbortSignal};
const obj=(v:unknown):v is Record<string,unknown>=>typeof v==="object"&&v!==null&&!Array.isArray(v);

/** Contrato fechado: ausência, dependências contraditórias ou erro não autorizam
 * a interface a substituir carteira oficial por saldo local. */
export function validarCapacidadesWilddraw(v:unknown):CapacidadesWilddraw|null{
 if(!obj(v)||Object.keys(v).length!==(CHAVES.length+(Object.hasOwn(v,"metadados")?1:0)+(Object.hasOwn(v,"comercio")?1:0))||CHAVES.some(k=>!Object.hasOwn(v,k)||typeof v[k]!=="boolean")||(Object.hasOwn(v,"metadados")&&typeof v.metadados!=="boolean")||(Object.hasOwn(v,"comercio")&&typeof v.comercio!=="boolean"))return null;
 const c={...Object.fromEntries(CHAVES.map(k=>[k,v[k]])),...(Object.hasOwn(v,"metadados")?{metadados:v.metadados as boolean}:{}),...(Object.hasOwn(v,"comercio")?{comercio:v.comercio as boolean}:{})} as CapacidadesWilddraw;
 if((c.comercio&&!c.campanha)||(c.metadados&&!c.save)||(c.campanha&&!c.save)||(c.versoes&&!c.campanha)||(c.emitir&&!c.campanha)||(c.loja&&!c.campanha)||
  (c.mercadores&&!c.loja)||(c.oficina&&!c.loja)||(c.descarte&&!(c.oficina&&c.mercadores))||
  ((c.reforco||c.forjaRegional||c.aprimoramento||c.reliquia)&&!c.versoes)||(c.reliquia&&!c.competicao))return null;
 return Object.freeze(c);
}

export async function consultarCapacidadesWilddraw(op:Opcoes):Promise<CapacidadesWilddraw|null>{
 const c=op.credencial();if(!Number.isSafeInteger(op.conta)||op.conta<1||!c?.token||c.conta!==op.conta)return null;
 const atual=()=>{const a=op.credencial();return a?.conta===op.conta&&a.token===c.token;};
 try{
  const req=op.fetcher??globalThis.fetch.bind(globalThis);
  const r=await req(op.base.replace(/\/+$/,"")+"/games/wilddraw-capacidades",{method:"GET",headers:{Authorization:"Bearer "+c.token,Accept:"application/json"},cache:"no-store",redirect:"error",signal:op.signal});
  if(!atual()||op.signal?.aborted||!r.ok)return null;
  const j:unknown=await r.json();
  return atual()&&!op.signal?.aborted&&obj(j)&&j.nrStatus===r.status?validarCapacidadesWilddraw(j.body):null;
 }catch{return null;}
}
