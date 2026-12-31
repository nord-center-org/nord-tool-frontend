import { useEffect, type RefObject } from "react";
import { lerGamepad } from "./entrada";
import { BordaFocoNord, proximoFocoNord, type ComandoFoco } from "./focoNord";

/** Único foco de gamepad da Moldura: janela aberta ou pausa/fim, nunca durante a partida. */
export function useFocoGamepadNord(dialogo:RefObject<HTMLDialogElement|null>,overlay:RefObject<HTMLDivElement|null>,ativo:boolean){
 useEffect(()=>{const borda=new BordaFocoNord();let contexto:HTMLElement|null=null,padAnterior:string|null=null;let pendente:{acao:"a"|"b";alvo:HTMLElement|null}|null=null;
  const ler=()=>{
   const area=dialogo.current?.open?dialogo.current:ativo?overlay.current:null;
   if(area!==contexto){contexto=area;borda.reiniciar();pendente=null;}
   if(!area||!document.hasFocus()||document.hidden){borda.reiniciar();padAnterior=null;pendente=null;return;}
   try{
    const p=Array.from(navigator.getGamepads?.()??[]).find(x=>x?.connected&&(x.buttons.length||x.axes.length));if(!p){borda.reiniciar();padAnterior=null;pendente=null;return;}
    const id=p.id+"|"+p.index;if(id!==padAnterior){borda.reiniciar();padAnterior=id;pendente=null;}
    const l=lerGamepad(p.index),acao:ComandoFoco=l?.b?"b":l?.a?"a":l?.direcao??null;
    const comando=borda.ler(acao);
    // Confirmar/voltar só na soltura de todos os comandos físicos; o jogo nunca recebe o A que fechou a pausa.
    if(pendente){if(acao===null){const p=pendente;pendente=null;if(p.acao==="b"&&dialogo.current===area)dialogo.current.close();else if(p.acao==="a"&&p.alvo?.isConnected&&area.contains(p.alvo)&&document.activeElement===p.alvo)p.alvo.click();return;}if(acao!==pendente.acao)pendente=null;}
    if(!comando)return;
    const alvos=Array.from(area.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],select:not(:disabled),input:not(:disabled):not([type=hidden])')).filter(e=>!e.closest('[inert]')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden");
    const atual=alvos.indexOf(document.activeElement as HTMLElement),el=alvos[atual];
    if(comando==="b"){if(dialogo.current===area)pendente={acao:"b",alvo:null};return;}
    if(comando==="a"){if(!el){alvos[0]?.focus();return;}if(!(el instanceof HTMLSelectElement)&&!(el instanceof HTMLInputElement&&el.type==="range"))pendente={acao:"a",alvo:el};return;}
    if((comando==="esquerda"||comando==="direita")&&el instanceof HTMLSelectElement){const n=el.options.length;if(n){el.selectedIndex=(el.selectedIndex+(comando==="direita"?1:-1)+n)%n;el.dispatchEvent(new Event("change",{bubbles:true}));}return;}
    if((comando==="esquerda"||comando==="direita")&&el instanceof HTMLInputElement&&el.type==="range"){if(comando==="direita")el.stepUp();else el.stepDown();el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));return;}
    const centros=alvos.map(e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});const i=proximoFocoNord(centros,atual,comando);if(i>=0)alvos[i]?.focus();
   }catch{/* browser ou gamepad indisponível, teclado e toque continuam */}
  };
  const timer=window.setInterval(ler,65);return()=>window.clearInterval(timer);
 },[dialogo,overlay,ativo]);
}
