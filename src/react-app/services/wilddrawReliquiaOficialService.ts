import {API_BASE} from "../config/api";
import {lerSessao} from "../utils/sessao";
import {EVENTO_SESSAO_ENCERRADA} from "./apiClient";
import {idPremio,validarVisaoReliquiaOficialWilddraw} from "./wilddrawReliquiaOficialContrato";
export type {VisaoReliquiaOficialWilddraw} from "./wilddrawReliquiaOficialContrato";
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
export function wilddrawReliquiaOficialService(conta:number){
 async function req(m:"GET"|"PUT",id?:string|null){
  const s=lerSessao(globalThis.sessionStorage);
  if(!s||s.usuario.id!==conta||!s.token)throw Error("Sessao alterada.");
  if(m==="PUT"&&id!==null&&!idPremio(id))throw Error("Reliquia invalida.");
  const r=await fetch(API_BASE+"/games/wilddraw-reliquias-oficiais",{method:m,cache:"no-store",headers:{Authorization:"Bearer "+s.token,...(m==="PUT"?{"Content-Type":"application/json"}:{})},...(m==="PUT"?{body:JSON.stringify({id})}:{}),signal:AbortSignal.timeout(15000)});
  if(r.status===401)window.dispatchEvent(new Event(EVENTO_SESSAO_ENCERRADA));
  if(!r.ok)throw Error("Nao confirmado pelo servidor.");
  const body:unknown=await r.json(),atual=lerSessao(globalThis.sessionStorage);
  const visao=obj(body)&&body.nrStatus===200?validarVisaoReliquiaOficialWilddraw(body.body):undefined;
  if(!visao||!atual||atual.usuario.id!==conta||atual.token!==s.token||m==="PUT"&&visao.equipada!==id)throw Error("Resposta incompatível.");
  return visao;
 }
 return {consultar:()=>req("GET"),selecionar:(id:string|null)=>req("PUT",id)};
}
