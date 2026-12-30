import {projetarChavesMetadadosWilddraw,type MetadadosPortateisWilddraw as M} from "../components/games/jogos/limiar/metadadosPortateisWilddraw.ts";
export type VisaoMetadadosWilddraw={revisao:number;snapshot:M|null;atualizado:string|null};
export type OperacaoMetadadosWilddraw={idOperacao:string;revisaoBase:number;snapshot:M};
export type ResultadoMetadadosWilddraw={situacao:"salvo"|"conflito";idempotente:boolean;atual:VisaoMetadadosWilddraw};
export type TransporteMetadadosWilddraw={ler:()=>Promise<VisaoMetadadosWilddraw>;salvar:(o:OperacaoMetadadosWilddraw)=>Promise<ResultadoMetadadosWilddraw>};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
export async function validarVisaoMetadadosWilddraw(conta:number,v:unknown):Promise<VisaoMetadadosWilddraw>{
 if(!obj(v)||Object.keys(v).length!==3||typeof v.revisao!=="number"||!Number.isSafeInteger(v.revisao)||v.revisao<0||!Object.hasOwn(v,"snapshot")||!Object.hasOwn(v,"atualizado"))throw Error("Metadados inválidos.");
 if(v.revisao===0){if(v.snapshot!==null||v.atualizado!==null)throw Error("Revisão inválida.");return {revisao:0,snapshot:null,atualizado:null};}
 if(typeof v.atualizado!=="string"||!Number.isFinite(Date.parse(v.atualizado)))throw Error("Revisão inválida.");
 const {snapshot}=await projetarChavesMetadadosWilddraw(conta,v.snapshot);return {revisao:v.revisao,snapshot,atualizado:v.atualizado};
}
export function criarTransporteMetadadosWilddraw(op:{base:string;conta:number;credencial:()=>{conta:number;token:string}|null;fetcher?:typeof fetch;signal?:AbortSignal}):TransporteMetadadosWilddraw{
 const info=()=>{const c=op.credencial();if(!c?.token||c.conta!==op.conta||op.signal?.aborted)throw Error("Sessão alterada.");return c;};
 const req=async(metodo:"GET"|"PUT",corpo?:OperacaoMetadadosWilddraw)=>{
  const c=info();const atual=()=>{if(info().token!==c.token)throw Error("Sessão alterada.");};
  const r=await (op.fetcher??globalThis.fetch.bind(globalThis))(op.base.replace(/\/+$/,"")+"/games/wilddraw-save/metadados",{method:metodo,headers:{Authorization:"Bearer "+c.token,Accept:"application/json",...(corpo?{"Content-Type":"application/json"}:{})},...(corpo?{body:JSON.stringify({idOperacao:corpo.idOperacao,revisaoBase:corpo.revisaoBase,snapshot:corpo.snapshot})}:{}),cache:"no-store",redirect:"error",signal:op.signal});
  atual();if(!r.ok&&!(metodo==="PUT"&&r.status===409))throw Error("Save indisponível.");const j:unknown=await r.json();atual();if(!obj(j)||j.nrStatus!==r.status||!Object.hasOwn(j,"body"))throw Error("Save inválido.");return {r,j:j.body,atual};
 };
 return {async ler(){const {j,atual}=await req("GET");const v=await validarVisaoMetadadosWilddraw(op.conta,j);atual();return v;},async salvar(o){const {r,j,atual}=await req("PUT",o);if(!obj(j)||Object.keys(j).length!==3||typeof j.idempotente!=="boolean"||(j.situacao!=="salvo"&&j.situacao!=="conflito")||r.ok!==(j.situacao==="salvo"))throw Error("Save inválido.");const v=await validarVisaoMetadadosWilddraw(op.conta,j.atual);atual();return {situacao:j.situacao,idempotente:j.idempotente,atual:v};}};
}