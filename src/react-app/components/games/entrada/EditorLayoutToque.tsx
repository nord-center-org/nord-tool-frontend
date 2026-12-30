import { useRef, useState } from "react";
import type { ConfigControles } from "@/react-app/utils/games/configControles";
import { LAYOUT_TOQUE_PADRAO, moverLayoutToque, posicaoLayoutToque, resolverLayoutToque, type AlvoToque, type LayoutToque, type OrientacaoToque } from "@/react-app/utils/games/layoutToque";

const alvos=["movimento","a","b"] as const;
const nomes={movimento:"Analógico",a:"Botão A",b:"Botão B"};

export default function EditorLayoutToque({cfg,mudar}:{cfg:ConfigControles;mudar:(p:Partial<ConfigControles>)=>void}){
  const [orientacao,setOrientacao]=useState<OrientacaoToque>("retrato");
  const [alvo,setAlvo]=useState<AlvoToque>("movimento");
  const [rascunho,setRascunho]=useState<LayoutToque|null>(null);
  const area=useRef<HTMLDivElement>(null);
  const ativo=useRef<{id:number;alvo:AlvoToque;layout:LayoutToque}|null>(null);
  const layout=rascunho??cfg.layoutsToque[orientacao];
  const w=orientacao==="retrato"?300:500,h=orientacao==="retrato"?176:144;
  const tam={p:64,m:78,g:90}[cfg.tamanho];
  const geometria=resolverLayoutToque(w,h,tam,layout,cfg.canhoto);
  const salvar=(novo:LayoutToque)=>mudar({layoutPersonalizado:true,layoutsToque:{...cfg.layoutsToque,[orientacao]:novo}});
  const mover=(e:React.PointerEvent)=>{
    const a=ativo.current,r=area.current?.getBoundingClientRect();
    if(!a||!r||a.id!==e.pointerId)return;
    const p=posicaoLayoutToque(e.clientX-r.left,e.clientY-r.top,r.width,r.height,a.alvo,cfg.canhoto);
    a.layout=moverLayoutToque(a.layout,a.alvo,p);setRascunho(a.layout);
  };
  const terminar=(e:React.PointerEvent,gravar:boolean)=>{
    const a=ativo.current;if(!a||a.id!==e.pointerId)return;
    ativo.current=null;
    if(gravar)salvar(a.layout);
    setRascunho(null);
  };
  return <section className="grid gap-2 rounded-xl border border-white/10 bg-white/5 p-3" aria-label="Layout de toque">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" checked={cfg.layoutPersonalizado} onChange={e=>mudar({layoutPersonalizado:e.target.checked})} className="h-4 w-4 accent-cyan-300"/>
        Layout personalizado
      </label>
      <button type="button" onClick={()=>{mudar({layoutsToque:LAYOUT_TOQUE_PADRAO,layoutPersonalizado:false});setRascunho(null);}} className="rounded-lg bg-white/10 px-2 py-1 text-xs">Restaurar padrão</button>
    </div>
    <p className="text-xs text-slate-300">Arraste cada controle na faixa inferior. O jogo mantém o HUD livre; os botões não ficam uns sobre os outros.</p>
    <div role="radiogroup" aria-label="Orientação do layout" className="flex gap-2">
      {(["retrato","paisagem"] as const).map(o=><button key={o} type="button" role="radio" aria-checked={orientacao===o}
        onClick={()=>{ativo.current=null;setRascunho(null);setOrientacao(o);}} className={"rounded-lg px-3 py-1.5 text-xs font-bold "+(orientacao===o?"bg-cyan-300 text-slate-950":"bg-white/10")}>{o==="retrato"?"Retrato":"Paisagem"}</button>)}
    </div>
    <div className="mx-auto w-full max-w-lg rounded-xl border border-slate-500 bg-slate-900 p-1.5">
      <div className="mb-1 flex items-center justify-between rounded-md bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-400"><span>HUD reservado</span><span>⋯</span></div>
      <div ref={area} className="relative w-full overflow-hidden rounded-md bg-gradient-to-b from-slate-800 to-slate-950"
        style={{aspectRatio:w+"/"+h,touchAction:"none"}} aria-label={"Prévia "+orientacao}>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-slate-500/50"/>
        {alvos.map(k=>{
          const c=geometria.centros[k],d=geometria.diametros[k];
          return <button key={k} type="button" aria-label={"Mover "+nomes[k]} aria-pressed={alvo===k}
            onPointerDown={e=>{e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId);}catch{/* webview */}ativo.current={id:e.pointerId,alvo:k,layout};setAlvo(k);}}
            onPointerMove={mover} onPointerUp={e=>terminar(e,true)} onPointerCancel={e=>terminar(e,false)} onLostPointerCapture={e=>terminar(e,false)}
            onClick={()=>setAlvo(k)}
            className={"absolute grid touch-none select-none place-items-center rounded-full border-2 text-xs font-black shadow-md "+(alvo===k?"border-cyan-200 bg-cyan-700/80":"border-slate-400 bg-slate-700/75")}
            style={{left:c.x/w*100+"%",top:c.y/h*100+"%",width:d/w*100+"%",aspectRatio:1,transform:"translate(-50%,-50%)",opacity:Math.max(.35,cfg.opacidade/100)}}>
            {k==="movimento"?<span aria-hidden className="text-xl">⊕</span>:k.toUpperCase()}
          </button>;
        })}
      </div>
    </div>
    <div role="radiogroup" aria-label="Controle a posicionar" className="flex flex-wrap gap-1">
      {alvos.map(k=><button key={k} type="button" role="radio" aria-checked={alvo===k} onClick={()=>setAlvo(k)}
        className={"rounded-md px-2 py-1 text-xs "+(alvo===k?"bg-cyan-300 text-slate-950":"bg-white/10")}>{nomes[k]}</button>)}
    </div>
    {(["x","y"] as const).map(eixo=><label key={eixo} className="grid gap-1 text-xs font-bold">
      {nomes[alvo]} · {eixo==="x"?"Horizontal":"Vertical"} {layout[alvo][eixo]}%
      <input type="range" min={0} max={100} value={layout[alvo][eixo]} onChange={e=>salvar(moverLayoutToque(layout,alvo,{...layout[alvo],[eixo]:Number(e.target.value)}))} className="w-full accent-cyan-300"/>
    </label>)}
  </section>;
}
