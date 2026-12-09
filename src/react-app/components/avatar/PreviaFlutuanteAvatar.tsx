import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";

function encontrarRolagem(el: HTMLElement) {
  for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement) {
    if(/auto|scroll|overlay/.test(getComputedStyle(p).overflowY))return p;
  }
  return null;
}

export default function PreviaFlutuanteAvatar({ children }: { children: ReactNode }) {
  const apoio=useRef<HTMLDivElement>(null);
  const voltarComFoco=useRef(false);
  const [host,setHost]=useState<HTMLDivElement|null>(null);
  const [flutua,setFlutua]=useState(false);

  useLayoutEffect(()=>{
    const no=document.createElement("div");
    setHost(no);
    return ()=>no.remove();
  },[]);

  useLayoutEffect(()=>{
    const original=apoio.current;
    if(!original||!host)return;
    const destino=flutua?document.body:original;
    host.className=flutua
      ?"fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-3 z-40 w-[min(46vw,13rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:right-6 sm:w-56"
      :"h-full";
    host.dataset.previaAvatar=flutua?"flutuante":"encaixada";
    if(host.parentElement!==destino)destino.append(host);
    if(!flutua&&voltarComFoco.current){
      voltarComFoco.current=false;
      original.focus({preventScroll:true});
    }
  },[flutua,host]);

  useEffect(()=>{
    const original=apoio.current;
    if(!original)return;
    const rolagem=encontrarRolagem(original);
    const obs=new IntersectionObserver(([registro])=>{
      setFlutua(!registro.isIntersecting&&registro.boundingClientRect.bottom<=(registro.rootBounds?.top??0));
    },{root:rolagem});
    obs.observe(original);
    return ()=>obs.disconnect();
  },[]);

  function voltar(){
    if(!apoio.current)return;
    voltarComFoco.current=true;
    const reduzirMovimento=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    apoio.current.scrollIntoView({block:"start",behavior:reduzirMovimento?"instant":"smooth"});
  }

  return <>
    <div ref={apoio} tabIndex={-1} aria-label="Prévia principal do avatar" className="relative h-[350px] scroll-mt-4 outline-none sm:h-[410px]" />
    {host&&createPortal(<>
      <button hidden={!flutua} type="button" onClick={voltar}
        aria-label="Voltar à prévia grande" title="Voltar à prévia grande"
        className="w-full items-center justify-between border-b border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700"
        style={flutua?{display:"flex"}:undefined}>
        Prévia 3D <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
      </button>
      <div className={`relative bg-gradient-to-br from-[#e7f0ee] via-[#d8e5e8] to-[#b8cdd1] ${flutua?"aspect-[1.12]":"h-full"}`}>{children}</div>
    </>,host)}
  </>;
}
