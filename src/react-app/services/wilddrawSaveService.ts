import {API_BASE} from "../config/api";
import {lerSessao} from "../utils/sessao";
import {EVENTO_SESSAO_ENCERRADA} from "./apiClient";
import {criarTransporteSaveWilddraw} from "./wilddrawSaveTransporte";

/** Instância vinculada à conta na abertura do hub, nunca a um token armazenado pelo jogo. */
export function wilddrawSaveService(conta:number){
 return criarTransporteSaveWilddraw({base:API_BASE,conta,credencial:()=>{
  try{const s=lerSessao(globalThis.sessionStorage);return s?{conta:s.usuario.id,token:s.token}:null;}catch{return null;}
 },aoExpirar:()=>{if(typeof window!=="undefined")window.dispatchEvent(new Event(EVENTO_SESSAO_ENCERRADA));}});
}
