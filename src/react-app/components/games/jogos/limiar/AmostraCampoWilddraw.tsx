import { useEffect, useRef } from "react";
import { criarLimiar, type BiomaLimiar, type EstadoLimiar } from "@/react-app/utils/games/limiar";
import { criarCenaLimiar } from "./CenaLimiar";
import { mapaDaPartidaWilddraw } from "./mapaPartidaWilddraw";
import { pintarCampoWilddraw2d } from "./campoWilddraw2d";

export default function AmostraCampoWilddraw({bioma,semente}:{bioma:BiomaLimiar;semente:number}){
  const area=useRef<HTMLDivElement>(null);
  const anterior=useRef<EstadoLimiar|null>(null);
  const pintar=useRef<(()=>void)|null>(null);
  useEffect(()=>{
    const palco=area.current;
    if(!palco)return;
    const hud=document.createElement("canvas");
    hud.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    hud.setAttribute("aria-hidden","true");palco.append(hud);
    const cena=criarCenaLimiar(palco,hud,"jardim",[],()=>pintar.current?.(),1,undefined,true);
    const desenhar=()=>{
      const e=anterior.current,w=palco.clientWidth,h=palco.clientHeight;
      if(!e||w<1||h<1)return;
      if(cena?.desenhar(e,3.5,w,h,window.devicePixelRatio||1,[])){palco.dataset.visual="3d";hud.hidden=true;return;}
      hud.hidden=false;hud.width=w;hud.height=h;
      const ctx=hud.getContext("2d"),mapa=mapaDaPartidaWilddraw(e);
      if(ctx&&mapa?.campo){
        const escala=Math.min(w/28,h/18)*.97,largura=28*escala,altura=18*escala;
        ctx.fillStyle="#191b16";ctx.fillRect(0,0,w,h);ctx.save();
        ctx.translate((w-largura)/2,(h-altura)/2);
        pintarCampoWilddraw2d(ctx,largura,altura,mapa.campo,e.bioma);ctx.restore();
      }
      palco.dataset.visual="2d";
    };
    pintar.current=desenhar;
    const ob=new ResizeObserver(desenhar);ob.observe(palco);
    return ()=>{pintar.current=null;ob.disconnect();cena?.destruir();hud.remove();};
  },[]);
  useEffect(()=>{
    const e=criarLimiar({modo:"expedicao",semente,bioma,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,bots:[null]});
    e.jogadores=[];e.monstros=[];e.pulsos=[];e.itens=[];
    anterior.current=e;pintar.current?.();
  },[bioma,semente]);
  return <div className="aq-preview-campo wd-mapa-inteiro" ref={area} role="img" aria-label="Campo da partida gerado para o bioma selecionado"/>;
}
