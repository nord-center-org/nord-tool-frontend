import {useCallback,useMemo,useRef,useState,useEffect} from "react";
import {chavePerfil,lerPerfil,salvarPerfil,type PerfilArena,type ArmazenamentoPerfil} from "./perfilArena";
function armazenamento():ArmazenamentoPerfil|null{try{return globalThis.localStorage??null;}catch{return null;}}
/** Preferência do aparelho, sem gravar a conta anterior ao alternar o usuário. */
export function usePerfilArena(conta?:number|string|null){
 const chave=chavePerfil(conta),inicial=useMemo(()=>lerPerfil(armazenamento(),conta),[conta]);
 const [edicao,setEdicao]=useState<{chave:string;perfil:PerfilArena}|null>(null);
 const perfil=edicao?.chave===chave?edicao.perfil:inicial;
 const atual=useRef({chave,perfil});atual.current={chave,perfil};
 const mudar=useCallback((parte:Partial<PerfilArena>)=>{
  if(atual.current.chave!==chave)return; // evento obsoleto de outra conta
  const novo=salvarPerfil(armazenamento(),conta,{...atual.current.perfil,...parte});
  atual.current={chave,perfil:novo};setEdicao(atual.current);
 },[chave,conta]);
 useEffect(()=>{
  const sincronizar=(e:StorageEvent)=>{if((e.key===chave||e.key===null)&&atual.current.chave===chave){atual.current={chave,perfil:lerPerfil(armazenamento(),conta)};setEdicao(atual.current);}};
  window.addEventListener("storage",sincronizar);return()=>window.removeEventListener("storage",sincronizar);
 },[chave,conta]);
 return {perfil,mudar};
}
