import { useLayoutEffect, useRef } from "react";
import type { CartaLimiar } from "@/react-app/utils/games/cartasLimiar";
import { desenharArtePoderWilddraw } from "./artePoderWilddraw";
import "./PoderCartaoWilddraw.css";

/** Collection thumbnails share the exact artwork displayed in the arena, with no continuous offscreen animation. */
export default function ArtePoderWilddraw({carta}:{carta:CartaLimiar}){
  const quadro=useRef<HTMLSpanElement>(null);
  useLayoutEffect(()=>{
    const el=quadro.current;if(!el)return;
    el.replaceChildren(desenharArtePoderWilddraw(carta));
    return ()=>{el.replaceChildren();};
  },[carta]);
  return <span aria-hidden="true" ref={quadro} className="wilddraw-arte-colecao"/>;
}