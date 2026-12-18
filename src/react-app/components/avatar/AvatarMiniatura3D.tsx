
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as T from "three";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "./baseAvatarBlender";
import type { ConfigBaseAvatar } from "./configBaseAvatar";

type Enquadramento="rosto"|"busto"|"corpo";
type Tarefa={chave:string;estudio:ConfigBaseAvatar;vista:Enquadramento;ativo:boolean;resultado:(url:string|null)=>void};
const cache=new Map<string,string>(), fila:Tarefa[]=[];
let renderer:T.WebGLRenderer|undefined, executando=false, liberar=0;
function renderizar(t:Tarefa) {
  renderer??=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power",preserveDrawingBuffer:true});
  renderer.setSize(192,192,false);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.AgXToneMapping;
  renderer.toneMappingExposure=1.13;
  const cena=new T.Scene(), avatar=montarBaseAvatarBlender(t.estudio);
  try {
    cena.add(avatar.raiz);
    const caixa=new T.Box3().setFromObject(avatar.raiz,true), altura=caixa.max.y-caixa.min.y;
    if(!Number.isFinite(altura)||altura<.2) return "";
    const faixa=t.vista==="rosto"?.29:t.vista==="busto"?.54:1.08;
    const centroY=caixa.min.y+altura*(t.vista==="rosto"?.925:t.vista==="busto"?.765:.5);
    const metade=altura*faixa*.5;
    const cam=new T.OrthographicCamera(-metade,metade,metade,-metade,.01,20);
    cam.position.set(.33,centroY+.025,3.4);cam.lookAt(0,centroY,0);
    cena.add(new T.HemisphereLight("#fff6e8","#b2bacc",2.4));
    const luz=new T.DirectionalLight("#fff1df",2.6);luz.position.set(-1.8,3.6,4);cena.add(luz);
    renderer.render(cena,cam);
    return renderer.domElement.toDataURL("image/webp",.84);
  } finally { avatar.dispose(); }
}
async function consumir() {
  if(executando)return;
  const t=fila.shift();
  if(!t?.ativo){if(fila.length)requestAnimationFrame(()=>void consumir());return;}
  executando=true;
  try {
    await carregarCorpoHumano();
    if(t?.ativo) {
      const url=cache.get(t.chave)??renderizar(t);
      if(url) {
        cache.set(t.chave,url);
        if(cache.size>90)cache.delete(cache.keys().next().value!);
        t.resultado(url);
      } else t.resultado(null);
    }
  } catch(erro) {
    if(import.meta.env.DEV)console.warn("Prévia do Estúdio 3D não disponível",erro);
    t.resultado(null);
    for(const pendente of fila.splice(0)) if(pendente.ativo) pendente.resultado(null);
  } finally {
    executando=false;
    if(fila.length) requestAnimationFrame(()=>void consumir());
    else liberar=window.setTimeout(()=>{renderer?.dispose();renderer?.forceContextLoss();renderer=undefined;},2000);
  }
}
export default function AvatarMiniatura3D({estudio,vista,className="",fallback,quandoIndisponivel}:{estudio:ConfigBaseAvatar;vista:Enquadramento;className?:string;fallback?:ReactNode;quandoIndisponivel?:ReactNode}){
  const assinatura=JSON.stringify(estudio), chave=vista+"|"+assinatura;
  const [resultado,setResultado]=useState<{chave:string;url:string|null}|null>(null);
  const url=resultado?.chave===chave ? resultado.url : cache.get(chave);
  const indisponivel=resultado?.chave===chave && resultado.url===null;
  const [perto,setPerto]=useState(false);
  const elemento=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const alvo=elemento.current;
    if(!alvo || typeof IntersectionObserver==="undefined"){setPerto(true);return;}
    const o=new IntersectionObserver(([i])=>{if(i.isIntersecting){setPerto(true);o.disconnect();}},{rootMargin:"160px"});
    o.observe(alvo);
    return ()=>o.disconnect();
  },[]);
  useEffect(()=>{
    if(!perto)return;
    const anterior=cache.get(chave);
    if(anterior){setResultado({chave,url:anterior});return;}
    window.clearTimeout(liberar);
    const t:Tarefa={chave,estudio:JSON.parse(assinatura) as ConfigBaseAvatar,vista,ativo:true,resultado:next=>{if(t.ativo)setResultado({chave,url:next});}};
    fila.push(t);
    const frame=requestAnimationFrame(()=>void consumir());
    return ()=>{cancelAnimationFrame(frame);t.ativo=false;const i=fila.indexOf(t);if(i>=0)fila.splice(i,1);};
  },[chave,assinatura,perto,vista]);
  return <span ref={elemento} className="block">
    {url?<img src={url} alt="" draggable={false} aria-hidden="true" data-avatar-modelo="nordtool-3d"
      className={className} width={192} height={192} /> : (indisponivel?quandoIndisponivel:undefined)??fallback??<span aria-hidden="true" className={className} />}
  </span>;
}
