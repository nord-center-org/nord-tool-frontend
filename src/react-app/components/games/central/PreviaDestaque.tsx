import {useEffect,useRef,useState} from "react";
import CapaJogo from "./CapaJogo";
import {previaDoJogo,type PreviaGame} from "@/react-app/utils/games/previasGames";
import type {Jogo} from "@/react-app/utils/games/catalogo";

/** Só o destaque ativo e visível pode carregar vídeo. A capa é preservada para falha, preferência de movimento ou falta de manifesto. */
export default function PreviaDestaque({jogo,entrada}:{jogo:Jogo;entrada?:PreviaGame}){
  const previa=previaDoJogo(jogo.id,entrada?[entrada]:undefined),area=useRef<HTMLDivElement>(null);
  const [visivel,setVisivel]=useState(false),[falhou,setFalhou]=useState(false);
  const [movimento,setMovimento]=useState(()=>typeof window!=="undefined"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [abaVisivel,setAbaVisivel]=useState(()=>typeof document!=="undefined"&&!document.hidden);
  useEffect(()=>{
    const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
    const mudou=()=>setMovimento(!mq.matches),aba=()=>setAbaVisivel(!document.hidden);
    mq.addEventListener("change",mudou);document.addEventListener("visibilitychange",aba);
    const obs=typeof IntersectionObserver==="undefined"?null:new IntersectionObserver(([e])=>setVisivel(e.isIntersecting),{threshold:.15});
    if(area.current)obs?.observe(area.current);
    return()=>{obs?.disconnect();mq.removeEventListener("change",mudou);document.removeEventListener("visibilitychange",aba);};
  },[]);
  const mostrar=!!previa&&movimento&&abaVisivel&&visivel&&!falhou;
  return <div ref={area} aria-hidden className="absolute inset-0 overflow-hidden">
    <CapaJogo jogo={jogo} className="absolute left-0 top-0 w-full -translate-y-[22%] sm:top-1/2 sm:-translate-y-1/2" />
    {mostrar&&<video key={previa.arquivo} src={previa.arquivo} autoPlay muted playsInline loop preload="none"
      onLoadedData={e=>{e.currentTarget.style.opacity="1"}} onError={()=>setFalhou(true)}
      className="absolute inset-0 h-full w-full object-cover opacity-0"/>}
  </div>;
}
