import {useMemo,type MutableRefObject} from "react";
import type {Controles} from "./controles";
import ControleVirtual from "../games/entrada/ControleVirtual";
import type {EstadoControle} from "../games/entrada/entrada";

/** Reutiliza o mesmo analógico flutuante dos jogos: âncora, clamp, deadzone, opacidade e pointerIds. */
export default function Joystick({controles,arena=false,interagir=false,dormindo=false}:{controles:MutableRefObject<Controles>;arena?:boolean;interagir?:boolean;dormindo?:boolean}){
  const ponte=useMemo(()=>{
    const virtual:EstadoControle={
      direcao:null,pausa:false,
      get eixoX(){return controles.current.joystick.x;},set eixoX(v){controles.current.joystick.x=v??0;},
      get eixoY(){return controles.current.joystick.y;},set eixoY(v){controles.current.joystick.y=v??0;},
      get a(){return controles.current.pularToque;},set a(v){controles.current.pularToque=v;},
      get b(){return controles.current.descerToque;},set b(v){if(!interagir)controles.current.descerToque=v;},
    };
    return {virtual,soltarAnalogico(){controles.current.joystick={x:0,y:0};virtual.direcao=null;},
      tocarDirecao(){},tocarVetor(x:number,y:number){controles.current.joystick={x,y};},
      tocar(k:"a"|"b"|"pausa"){if(interagir&&k==="b")controles.current.interagir++;}};
  },[controles,interagir]);
  return <ControleVirtual controles={ponte} rotuloA="Pular" rotuloB={interagir?"Interagir":"Descer"} sobreposto={arena} dormindo={dormindo}/>;
}
