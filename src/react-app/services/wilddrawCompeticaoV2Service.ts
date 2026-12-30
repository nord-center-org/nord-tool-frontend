import {API_BASE} from "../config/api";
import {lerSessao} from "../utils/sessao";
import {EVENTO_SESSAO_ENCERRADA} from "./apiClient";
import {criarTransporteCompeticaoV2} from "./wilddrawCompeticaoV2Transporte";
export function wilddrawCompeticaoV2Service(conta:number){
 return criarTransporteCompeticaoV2({base:API_BASE,conta,credencial:()=>{
  try{const s=lerSessao(globalThis.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}
 },aoExpirar:()=>{if(typeof window!=="undefined")window.dispatchEvent(new Event(EVENTO_SESSAO_ENCERRADA));}});
}
