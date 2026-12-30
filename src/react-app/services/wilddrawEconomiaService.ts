import {API_BASE} from "../config/api";
import {lerSessao} from "../utils/sessao";
import {EVENTO_SESSAO_ENCERRADA} from "./apiClient";
import {criarTransporteEconomiaWilddraw} from "./wilddrawEconomiaTransporte";
import {criarTransporteEconomiaV2Wilddraw,criarTransporteEconomiaVersoesWilddraw} from "./wilddrawEconomiaV2Transporte";

export function wilddrawEconomiaService(conta:number){
 return criarTransporteEconomiaWilddraw({base:API_BASE,conta,credencial:()=>{
  try{const s=lerSessao(globalThis.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}
 },aoExpirar:()=>{if(typeof window!=="undefined")window.dispatchEvent(new Event(EVENTO_SESSAO_ENCERRADA));}});
}

/** Somente o modo oficial opt-in usa V2. A API desativada não vira saldo local. */
export function wilddrawEconomiaV2Service(conta:number){
 return criarTransporteEconomiaV2Wilddraw({base:API_BASE,conta,credencial:()=>{
  try{const s=lerSessao(globalThis.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}
 },aoExpirar:()=>{if(typeof window!=="undefined")window.dispatchEvent(new Event(EVENTO_SESSAO_ENCERRADA));}});
}
export function wilddrawEconomiaVersoesService(conta:number){
 return criarTransporteEconomiaVersoesWilddraw({base:API_BASE,conta,credencial:()=>{
  try{const s=lerSessao(globalThis.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}
 },aoExpirar:()=>{if(typeof window!=="undefined")window.dispatchEvent(new Event(EVENTO_SESSAO_ENCERRADA));}});
}
export function sessaoAtivaEconomiaWilddraw(conta:number){
 try{return lerSessao(globalThis.sessionStorage)?.usuario.id===conta;}catch{return false;}
}
