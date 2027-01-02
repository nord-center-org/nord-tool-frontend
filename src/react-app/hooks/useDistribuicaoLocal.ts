import { useEffect,useMemo,useState } from "react";
import { gamepadDoP1 } from "@/react-app/components/games/entrada/entrada";
import { atualizarHubLocal,DistribuidorLocal,hubLocal,type PadLocal,type ModoP1 } from "@/react-app/components/games/entrada/distribuicaoLocal";
const assinatura=(ps:readonly PadLocal[])=>ps.map(p=>[p.token,p.index,p.pendente].join(":")).join("|");
/** Atualiza lobby sem reiniciar sessão; exclusões manuais seguem o token, não o índice. */
export function useDistribuicaoLocal(anfitriao:boolean,remotos:number,limite=8){
  const [distribuidor]=useState(()=>new DistribuidorLocal());
  const [pads,setPads]=useState(atualizarHubLocal);
  const [versao,setVersao]=useState(0);
  useEffect(()=>{
    const atualizar=()=>{const agora=atualizarHubLocal();setPads(p=>assinatura(p)===assinatura(agora)?p:agora);};
    window.addEventListener("gamepadconnected",atualizar);window.addEventListener("gamepaddisconnected",atualizar);
    const t=window.setInterval(atualizar,120);
    return()=>{clearInterval(t);window.removeEventListener("gamepadconnected",atualizar);window.removeEventListener("gamepaddisconnected",atualizar);};
  },[]);
  const distribuicao=useMemo(()=>{void versao;return distribuidor.distribuir(pads,gamepadDoP1(),anfitriao,remotos,limite);},[distribuidor,pads,anfitriao,remotos,limite,versao]);
  const alternarPad=(indice:number,entrar:boolean,partidaAtiva=false)=>{
    const p=pads.find(p=>p.index===indice);
    if(!p||p.token===distribuicao.principal?.token||p.token===distribuicao.compartilhado?.token||p.pendente&&partidaAtiva)return;
    if(entrar&&p.pendente){hubLocal.liberarPendente(p.token);setPads(atualizarHubLocal());}
    distribuidor.excluir(p.token,!entrar);setVersao(v=>v+1);
  };
  const configurarP1=(modo:ModoP1,token:string|null,segundo:string|null)=>{
    if(!anfitriao)return;
    if(distribuidor.configurarP1(modo,token,segundo,pads))setVersao(v=>v+1);
  };
  return {pads,distribuicao,alternarPad,configurarP1,modoP1:distribuidor.modoP1(),tokenPrincipal:distribuidor.tokenPrincipal(),tokenCompartilhado:distribuidor.tokenCompartilhado()};
}
