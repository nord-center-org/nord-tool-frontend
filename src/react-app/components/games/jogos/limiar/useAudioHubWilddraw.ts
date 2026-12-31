import {useEffect} from "react";
import {audioOriginalWilddraw} from "./audioOriginalWilddraw";
import {criarLimitadorSomWilddraw} from "./preferenciasSomWilddraw";

export function useAudioHubWilddraw(conta?:number,ativo=true){
 useEffect(()=>{
  if(!ativo)return;
  const s=audioOriginalWilddraw.abrir(conta,"hub"),limite=criarLimitadorSomWilddraw();
  const menu=(e:MouseEvent)=>{
   const alvo=e.target;
   if(e.isTrusted&&alvo instanceof Element&&alvo.closest("button")&&limite.permitir("menu"))s.tocar("menu");
  };
  document.addEventListener("click",menu);
  return ()=>{document.removeEventListener("click",menu);s.fechar();};
 },[conta,ativo]);
}
