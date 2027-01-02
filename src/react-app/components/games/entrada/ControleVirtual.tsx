import { useEffect, useRef } from "react";
import { eixoAnalogicoToque, lerAnalogico } from "@/react-app/utils/games/configControles";
import { atualizarOrigemToque, resolverLayoutToque } from "@/react-app/utils/games/layoutToque";
import type { Direcao } from "@/react-app/utils/games/bombas";
import { useConfigControles } from "./useConfigControles";
import { vibrar, type Controles } from "./entrada";
import IndicadorGamepad,{useFonteEntrada} from "./IndicadorGamepad";

const TAM = { p: 104, m: 128, g: 150 } as const;
const SETAS: { d: Direcao; s: string }[] = [
  { d: "cima", s: "▲" }, { d: "baixo", s: "▼" },
  { d: "esquerda", s: "◀" }, { d: "direita", s: "▶" },
];

/** Controle comum aos jogos nativos e celulares remotos. Cada dedo tem seu
 * próprio identificador; não intercepta a metade de ação nem o HUD superior. */
export default function ControleVirtual({ controles, rotuloA = "Bomba", rotuloB = "Ação", sobreposto = false }: { controles: Controles; rotuloA?: string; rotuloB?: string; sobreposto?: boolean }) {
  const cfg = useConfigControles();
  const fonte=useFonteEntrada(controles);
  // Só no automático o controle desenhado some quando um gamepad assume; com o modo fixo, a escolha da pessoa vale.
  const oculto=cfg.modo==="auto"&&fonte==="gamepad"&&cfg.naTela==="auto";
  const raiz=useRef<HTMLDivElement>(null), area=useRef<HTMLDivElement>(null), dpad=useRef<HTMLDivElement>(null);
  const base=useRef<HTMLSpanElement>(null),pino=useRef<HTMLSpanElement>(null);
  const botaoA=useRef<HTMLButtonElement>(null),botaoB=useRef<HTMLButtonElement>(null);
  const tam=TAM[cfg.tamanho];
  const dinamico=cfg.estilo==="analogico"&&cfg.baseAnalogico!=="fixa";
  const posicionado=cfg.layoutPersonalizado||(sobreposto&&dinamico);

  useEffect(()=>{
    const el=raiz.current;if(!el||!posicionado)return;
    const ajustar=()=>{
      const w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)return;
      const orientacao=window.matchMedia("(orientation: landscape)").matches?"paisagem":"retrato";
      // A custom layout can only occupy the bottom band, never the game HUD.
      const g=resolverLayoutToque(w,h,tam,cfg.layoutsToque[orientacao],cfg.canhoto);
      const zona=cfg.canhoto?w/2:0;
      for(const [k,v] of Object.entries(g.centros)){
        el.style.setProperty("--ng-"+k+"-x",String(v.x-(k==="movimento"?zona:0))+"px");
        el.style.setProperty("--ng-"+k+"-y",v.y+"px");
        el.style.setProperty("--ng-"+k+"-d",g.diametros[k as keyof typeof g.diametros]+"px");
      }
    };
    ajustar();
    const obs=typeof ResizeObserver!=="undefined"?new ResizeObserver(ajustar):null;
    obs?.observe(el);window.addEventListener("resize",ajustar);
    return()=>{obs?.disconnect();window.removeEventListener("resize",ajustar);};
  },[posicionado,tam,cfg.layoutsToque,cfg.canhoto,oculto]);

  // Direcional: toque nativo não passivo e mouse/caneta com pointer capture.
  useEffect(()=>{
    const el=area.current,visual=dpad.current;if(!el||!visual)return;
    let dedo:number|null=null,mouse:number|null=null;
    let origem:{x:number;y:number}|null=null;
    const setas=Array.from(visual.querySelectorAll<HTMLElement>("[data-direcao]"));
    const destacar=(x:number,y:number)=>{
      for(const s of setas){
        const d=s.dataset.direcao,ativo=(d==="direita"&&x>0)||(d==="esquerda"&&x<0)||(d==="baixo"&&y>0)||(d==="cima"&&y<0);
        if(ativo)s.dataset.ativo="";else delete s.dataset.ativo;
      }
    };
    const aplicar=(x:number,y:number)=>{
      const r=visual.getBoundingClientRect(),raio=Math.min(r.height,r.width)/2;
      if(!raio)return;
      const limite=raio*.57;
      if(!origem)origem=dinamico?{x,y}:{x:r.left+r.width/2,y:r.top+r.height/2};
      const mov=atualizarOrigemToque(dinamico?cfg.baseAnalogico:"fixa",origem,{x,y},limite);
      origem=mov.origem;
      const {dx,dy,pinoX,pinoY}=mov;
      if(dinamico&&base.current){
        // O centro lógico pode seguir o dedo para fora; a peça visual fica na
        // faixa inferior para não tapar HUD ou menus.
        const banda=raiz.current?.getBoundingClientRect();
        const ladoInicio=banda?banda.left+(cfg.canhoto?banda.width/2:0):0;
        const cx=banda?Math.min(ladoInicio+banda.width/2-raio,Math.max(ladoInicio+raio,origem.x)):origem.x;
        const cy=banda?Math.min(banda.bottom-raio,Math.max(banda.top+raio,origem.y)):origem.y;
        base.current.style.left=(cx-r.left-visual.clientLeft)+"px";
        base.current.style.top=(cy-r.top-visual.clientTop)+"px";
        visual.dataset.arrastando="";
      }
      const vetor=cfg.estilo==="analogico"?eixoAnalogicoToque(dx/limite,dy/limite,cfg.zonaMortaToque,cfg.sensibilidadeToque):lerAnalogico(dx/raio,dy/raio);
      const d:Direcao|null=!vetor.eixoX&&!vetor.eixoY?null:Math.abs(dx)>Math.abs(dy)?(dx>0?"direita":"esquerda"):(dy>0?"baixo":"cima");
      if(pino.current)pino.current.style.transform="translate(calc(-50% + "+pinoX+"px), calc(-50% + "+pinoY+"px))";
      if(vetor.eixoX!==controles.virtual.eixoX||vetor.eixoY!==controles.virtual.eixoY){
        if(d&&d!==controles.virtual.direcao){vibrar(8);controles.tocarDirecao(d);}
        if(d)controles.tocarVetor(vetor.eixoX,vetor.eixoY);
        controles.virtual.direcao=d;Object.assign(controles.virtual,vetor);
        destacar(vetor.eixoX,vetor.eixoY);
      }
    };
    const soltar=()=>{
      dedo=null;mouse=null;origem=null;delete visual.dataset.arrastando;
      if(base.current){base.current.style.left="";base.current.style.top="";}
      controles.virtual.direcao=null;controles.virtual.eixoX=controles.virtual.eixoY=0;destacar(0,0);
      if(pino.current)pino.current.style.transform="translate(-50%, -50%)";
    };
    const inicio=(e:TouchEvent)=>{
      if(dedo!==null||mouse!==null)return;
      const t=e.changedTouches[0];if(!t)return;
      e.preventDefault();controles.usarToque();dedo=t.identifier;aplicar(t.clientX,t.clientY);
    };
    const mover=(e:TouchEvent)=>{
      const t=Array.from(e.changedTouches).find(x=>x.identifier===dedo);
      if(t){e.preventDefault();aplicar(t.clientX,t.clientY);}
    };
    const fim=(e:TouchEvent)=>{if(Array.from(e.changedTouches).some(t=>t.identifier===dedo))soltar();};
    const pDown=(e:PointerEvent)=>{
      if(e.pointerType==="touch"||dedo!==null||mouse!==null||e.button!==0)return;
      e.preventDefault();controles.usarToque();mouse=e.pointerId;
      try{el.setPointerCapture(e.pointerId);}catch{/* ponte webview */}
      aplicar(e.clientX,e.clientY);
    };
    const pMove=(e:PointerEvent)=>{if(mouse===e.pointerId&&e.pointerType!=="touch")aplicar(e.clientX,e.clientY);};
    const pUp=(e:PointerEvent)=>{if(mouse===e.pointerId&&e.pointerType!=="touch")soltar();};
    const visibilidade=()=>{if(document.hidden)soltar();};
    const opc={passive:false} as AddEventListenerOptions;
    el.addEventListener("touchstart",inicio,opc);el.addEventListener("touchmove",mover,opc);
    el.addEventListener("touchend",fim);el.addEventListener("touchcancel",fim);
    el.addEventListener("pointerdown",pDown);el.addEventListener("pointermove",pMove);
    el.addEventListener("pointerup",pUp);el.addEventListener("pointercancel",pUp);el.addEventListener("lostpointercapture",pUp);
    window.addEventListener("blur",soltar);window.addEventListener("resize",soltar);document.addEventListener("visibilitychange",visibilidade);
    return()=>{
      el.removeEventListener("touchstart",inicio);el.removeEventListener("touchmove",mover);el.removeEventListener("touchend",fim);el.removeEventListener("touchcancel",fim);
      el.removeEventListener("pointerdown",pDown);el.removeEventListener("pointermove",pMove);el.removeEventListener("pointerup",pUp);el.removeEventListener("pointercancel",pUp);el.removeEventListener("lostpointercapture",pUp);
      window.removeEventListener("blur",soltar);window.removeEventListener("resize",soltar);document.removeEventListener("visibilitychange",visibilidade);soltar();
    };
  },[controles,cfg.estilo,cfg.baseAnalogico,cfg.tamanho,cfg.canhoto,cfg.zonaMortaToque,cfg.sensibilidadeToque,dinamico,posicionado,oculto]);

  useEffect(()=>{
    const pares:[HTMLButtonElement|null,"a"|"b"][]=[[botaoA.current,"a"],[botaoB.current,"b"]];
    const limpar:(()=>void)[]=[];
    for(const [el,k] of pares){
      if(!el)continue;
      const dedos=new Set<number>();let mouse:number|null=null,tecla=false;
      const sincronizar=()=>{
        const ativo=dedos.size>0||mouse!==null||tecla;
        if(ativo&&!controles.virtual[k]){controles.usarToque();controles.tocar(k);vibrar(15);}
        controles.virtual[k]=ativo;
        if(ativo)el.dataset.apertado="1";else delete el.dataset.apertado;
      };
      const inicio=(e:TouchEvent)=>{e.preventDefault();for(const t of Array.from(e.changedTouches))dedos.add(t.identifier);sincronizar();};
      const fim=(e:TouchEvent)=>{for(const t of Array.from(e.changedTouches))dedos.delete(t.identifier);sincronizar();};
      const pDown=(e:PointerEvent)=>{if(e.pointerType==="touch"||e.button!==0||mouse!==null)return;e.preventDefault();controles.usarToque();mouse=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch{/* webview */}sincronizar();};
      const pUp=(e:PointerEvent)=>{if(mouse===e.pointerId){mouse=null;sincronizar();}};
      const keyDown=(e:KeyboardEvent)=>{if(e.code!=="Space"&&e.code!=="Enter")return;e.preventDefault();e.stopPropagation();if(!e.repeat){tecla=true;sincronizar();}};
      const keyUp=(e:KeyboardEvent)=>{if(e.code!=="Space"&&e.code!=="Enter")return;e.preventDefault();e.stopPropagation();tecla=false;sincronizar();};
      const largar=()=>{dedos.clear();mouse=null;tecla=false;sincronizar();};
      const visibilidade=()=>{if(document.hidden)largar();};
      const opc={passive:false} as AddEventListenerOptions;
      el.addEventListener("touchstart",inicio,opc);el.addEventListener("touchend",fim);el.addEventListener("touchcancel",fim);
      el.addEventListener("pointerdown",pDown);el.addEventListener("pointerup",pUp);el.addEventListener("pointercancel",pUp);el.addEventListener("lostpointercapture",pUp);
      el.addEventListener("keydown",keyDown);el.addEventListener("keyup",keyUp);el.addEventListener("blur",largar);
      window.addEventListener("blur",largar);window.addEventListener("resize",largar);document.addEventListener("visibilitychange",visibilidade);
      limpar.push(()=>{
        el.removeEventListener("touchstart",inicio);el.removeEventListener("touchend",fim);el.removeEventListener("touchcancel",fim);
        el.removeEventListener("pointerdown",pDown);el.removeEventListener("pointerup",pUp);el.removeEventListener("pointercancel",pUp);el.removeEventListener("lostpointercapture",pUp);
        el.removeEventListener("keydown",keyDown);el.removeEventListener("keyup",keyUp);el.removeEventListener("blur",largar);
        window.removeEventListener("blur",largar);window.removeEventListener("resize",largar);document.removeEventListener("visibilitychange",visibilidade);largar();
      });
    }
    return()=>limpar.forEach(f=>f());
  },[controles,cfg.tamanho,cfg.canhoto,posicionado,oculto]);

  const botao=(ref:React.RefObject<HTMLButtonElement|null>,rotulo:string,letra:"A"|"B")=>(
    <button ref={ref} type="button" aria-label={rotulo} data-face={letra} className="ng-pad-face">
      <span aria-hidden="true" className="ng-pad-letter">{letra}</span>
      <span aria-hidden="true" className="ng-pad-action">{rotulo}</span>
    </button>
  );
  if(oculto)return <IndicadorGamepad controles={controles} rotuloA={rotuloA} rotuloB={rotuloB} permitirToque/>;
  return <>
    <link rel="stylesheet" href="/games-player/gamepad-shell.css" precedence="default"/>
    <div ref={raiz} className="ng-touch-shell" data-sobreposto={sobreposto?"sim":undefined} data-canhoto={cfg.canhoto?"sim":undefined}
      data-layout={posicionado?"sim":undefined} data-amplo={posicionado&&dinamico?"sim":undefined}
      style={{"--ng-pad":tam+"px","--ng-opacity":cfg.opacidade/100} as React.CSSProperties}>
      <div ref={area} className="ng-zona-movimento" role="group" aria-label="Área de movimento">
        <div ref={dpad} className="ng-touch-dpad" data-dinamico={dinamico?"":undefined} data-analogico={cfg.estilo==="analogico"?"":undefined}>
          {SETAS.map(s=><span key={s.d} aria-hidden="true" data-direcao={s.d}>{s.s}</span>)}
          {cfg.estilo==="analogico"&&<span ref={base} aria-hidden="true" className="ng-stick-base"><span ref={pino} className="ng-touch-stick" style={{transform:"translate(-50%, -50%)"}}/></span>}
        </div>
      </div>
      <div className="ng-pad-engraving" aria-hidden="true"><strong>NORD</strong><span>G A M E S</span></div>
      <div className="ng-pad-buttons" role="group" aria-label="Botões de ação">{botao(botaoB,rotuloB,"B")}{botao(botaoA,rotuloA,"A")}</div>
    </div>
  </>;
}
