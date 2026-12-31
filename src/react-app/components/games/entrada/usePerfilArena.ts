import {useCallback,useMemo,useState} from "react";
import {armazenamento} from "../audio/volumesConta";
import {chavePerfil,lerPerfil,salvarPerfil,type PerfilArena} from "./perfilArena";
/** Browser/aparelho local e conta isolados. A troca de conta nunca grava o perfil anterior. */
export function usePerfilArena(conta?:number|string|null){
 const chave=chavePerfil(conta),inicial=useMemo(()=>lerPerfil(armazenamento(),conta),[conta]);
 const [edicao,setEdicao]=useState<{chave:string;perfil:PerfilArena}|null>(null);
 const perfil=edicao?.chave===chave?edicao.perfil:inicial;
 const mudar=useCallback((parte:Partial<PerfilArena>)=>{setEdicao({chave,perfil:salvarPerfil(armazenamento(),conta,{...perfil,...parte})});},[chave,conta,perfil]);
 return {perfil,mudar};
}
