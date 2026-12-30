import {useEffect,useState} from "react";
import {Gamepad2,Smartphone} from "lucide-react";
import type {Controles} from "./entrada";
import {useConfigControles} from "./useConfigControles";

export function useFonteEntrada(controles:Controles){
 const [fonte,setFonte]=useState(()=>controles.fonteEntrada);
 useEffect(()=>controles.aoMudarFonte(setFonte),[controles]);
 return fonte;
}

/** Mostra os comandos do jogo, sem assumir posição de jogador ou abrir sala. */
export default function IndicadorGamepad({controles,rotuloA,rotuloB,permitirToque=false}:{controles:Controles;rotuloA:string;rotuloB:string;permitirToque?:boolean}){
 const cfg=useConfigControles();
 const a=cfg.gamepadTrocarAB?rotuloB:rotuloA,b=cfg.gamepadTrocarAB?rotuloA:rotuloB;
 return <>
  <link rel="stylesheet" href="/games-player/gamepad-shell.css" precedence="default"/>
  <div className="ng-gamepad-indicador">
   <p role="status"><Gamepad2 aria-hidden/><strong>Controle ativo</strong><span>A/X · {a}  |  B/Y · {b}  |  Start · Pausa</span></p>
   {permitirToque&&<button type="button" onClick={()=>controles.usarToque()} aria-label="Voltar ao controle de toque"><Smartphone aria-hidden/>Toque</button>}
  </div>
 </>;
}
