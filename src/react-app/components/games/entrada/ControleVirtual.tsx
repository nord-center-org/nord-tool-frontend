import { useEffect, useRef, useState } from "react";
import { lerAnalogico } from "@/react-app/utils/games/configControles";
import { arrastarJoystick, raioJoystick, type PontoJoystick } from "@/react-app/utils/games/joystickFlutuante";
import type { Direcao } from "@/react-app/utils/games/bombas";
import { useConfigControles } from "./useConfigControles";
import { vibrar, type Controles } from "./entrada";

const TAM = { p: 104, m: 128, g: 150 } as const;
const SETAS: { d: Direcao; s: string }[] = [
  { d: "cima", s: "▲" }, { d: "baixo", s: "▼" }, { d: "esquerda", s: "◀" }, { d: "direita", s: "▶" },
];

/** Um ponteiro por área e por ação; captura continua fora da zona e termina em neutro. */
export default function ControleVirtual({ controles, rotuloA = "Bomba", rotuloB = "Ação", sobreposto = false, zonaToda = false, dormindo = false, vibracaoConta = true }: {
  controles: Pick<Controles,"virtual"|"soltarAnalogico"|"tocarDirecao"|"tocarVetor"|"tocar">; rotuloA?: string; rotuloB?: string; sobreposto?: boolean; zonaToda?: boolean; dormindo?:boolean; vibracaoConta?: boolean;
}) {
  const cfg = useConfigControles();
  const vibra = useRef(vibracaoConta); vibra.current = vibracaoConta;
  const area = useRef<HTMLDivElement>(null), base = useRef<HTMLSpanElement>(null), pino = useRef<HTMLSpanElement>(null);
  const botaoA = useRef<HTMLButtonElement>(null), botaoB = useRef<HTMLButtonElement>(null);
  const [ativa, setAtiva] = useState({ eixoX: 0, eixoY: 0 });
  const dormindoRef=useRef(dormindo);dormindoRef.current=dormindo;
  const dinamico = cfg.estilo === "analogico" && cfg.baseAnalogico === "dinamica";
  const flutuante = dinamico && sobreposto;

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    let dedo: number | null = null, origem: PontoJoystick | null = null, raio = 1;
    const soltar = () => {
      const id=dedo; dedo=null; origem=null;
      if(id!==null&&el.hasPointerCapture(id))el.releasePointerCapture(id);
      delete el.dataset.arrastando;
      if(base.current){base.current.style.left="";base.current.style.top="";base.current.style.width="";base.current.style.height="";}
      if(pino.current)pino.current.style.transform="translate(-50%, -50%)";
      if(cfg.estilo === "analogico")controles.soltarAnalogico();
      else{controles.virtual.direcao=null;controles.virtual.eixoX=controles.virtual.eixoY=0;}
      setAtiva({eixoX:0,eixoY:0});
    };
    const aplicar = (e:PointerEvent) => {
      if(!origem)return;
      const r=el.getBoundingClientRect();
      const a=arrastarJoystick(origem,{x:e.clientX,y:e.clientY},raio,dinamico,cfg.zonaMortaToque??.12);
      if(!a)return;
      origem=a.centro;
      if(dinamico&&base.current){
        base.current.style.left=`${origem.x-r.left-el.clientLeft}px`;
        base.current.style.top=`${origem.y-r.top-el.clientTop}px`;
        base.current.style.width=base.current.style.height=`${raio*2.8}px`;
      }
      if(pino.current)pino.current.style.transform=`translate(calc(-50% + ${a.dx}px), calc(-50% + ${a.dy}px))`;
      const vetor=cfg.estilo==="analogico"?{eixoX:a.eixoX,eixoY:a.eixoY}:lerAnalogico(a.dx/raio,a.dy/raio,.18);
      const d:Direcao|null=!vetor.eixoX&&!vetor.eixoY?null:Math.abs(a.dx)>Math.abs(a.dy)?(a.dx>0?"direita":"esquerda"):(a.dy>0?"baixo":"cima");
      if(vetor.eixoX!==controles.virtual.eixoX||vetor.eixoY!==controles.virtual.eixoY){
        if(d&&d!==controles.virtual.direcao){if(vibra.current)vibrar(8);controles.tocarDirecao(d);}
        if(d)controles.tocarVetor(vetor.eixoX,vetor.eixoY);
        Object.assign(controles.virtual,vetor,{direcao:d});setAtiva(vetor);
      }
    };
    const inicio=(e:PointerEvent)=>{
      if(dedo!==null||e.button!==0||(dormindoRef.current&&e.pointerType!=="touch"))return;
      e.preventDefault();dedo=e.pointerId;
      const r=el.getBoundingClientRect();
      raio=dinamico?raioJoystick(cfg.tamanho,window.innerWidth,window.innerHeight):Math.max(1,r.height*(cfg.estilo==="setas" ? .5 : .285));
      origem=dinamico?{x:e.clientX,y:e.clientY}:{x:r.left+r.width/2,y:r.top+r.height/2};
      el.dataset.arrastando="";
      el.setPointerCapture(e.pointerId);aplicar(e);
    };
    const mover=(e:PointerEvent)=>{if(e.pointerId===dedo){e.preventDefault();aplicar(e);}};
    const fim=(e:PointerEvent)=>{if(e.pointerId===dedo)soltar();};
    const visibilidade=()=>{if(document.hidden)soltar();};
    // A zona fica invisível quando outra modalidade está ativa. Um toque verdadeiro na zona
    // acorda a mesma instância com o mesmo pointerId, sem bloquear mouse ou atalhos.
    const campo=el.closest("[data-joystick-campo]");
    const acordar=(ev:Event)=>{
      const e=ev as PointerEvent;
      if(!flutuante||e.pointerType!=="touch"||!(e.target instanceof Element)||el.contains(e.target)||e.target.closest("button,a,input,textarea,select,[role=button],[data-joystick-reservado]"))return;
      const r=el.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
      e.stopPropagation();inicio(e);
    };
    campo?.addEventListener("pointerdown",acordar,true);
    el.addEventListener("pointerdown",inicio);el.addEventListener("pointermove",mover);
    el.addEventListener("pointerup",fim);el.addEventListener("pointercancel",fim);el.addEventListener("lostpointercapture",fim);
    window.addEventListener("blur",soltar);window.addEventListener("resize",soltar);
    document.addEventListener("visibilitychange",visibilidade);
    return()=>{
      campo?.removeEventListener("pointerdown",acordar,true);
      el.removeEventListener("pointerdown",inicio);el.removeEventListener("pointermove",mover);
      el.removeEventListener("pointerup",fim);el.removeEventListener("pointercancel",fim);el.removeEventListener("lostpointercapture",fim);
      window.removeEventListener("blur",soltar);window.removeEventListener("resize",soltar);
      document.removeEventListener("visibilitychange",visibilidade);soltar();
    };
  },[controles,cfg.estilo,cfg.tamanho,cfg.canhoto,cfg.zonaMortaToque,dinamico,flutuante]);

  useEffect(()=>{
    const pares:[HTMLButtonElement|null,"a"|"b"][]=[[botaoA.current,"a"],[botaoB.current,"b"]];
    const limpar:(()=>void)[]=[];
    for(const [el,k] of pares){
      if(!el)continue;
      let dono:number|null=null, tecla=false;
      const atualizar=()=>{const ativo=dono!==null||tecla;controles.virtual[k]=ativo;if(ativo)el.dataset.apertado="1";else delete el.dataset.apertado;};
      const press=(e:PointerEvent)=>{if(dono!==null||e.button!==0)return;e.preventDefault();dono=e.pointerId;el.setPointerCapture(dono);controles.tocar(k);if(vibra.current)vibrar(15);atualizar();};
      const release=(e:PointerEvent)=>{if(e.pointerId!==dono)return;dono=null;atualizar();};
      const key=(e:KeyboardEvent)=>{if(e.code!=="Space"&&e.code!=="Enter")return;e.preventDefault();e.stopPropagation();if(!e.repeat){tecla=true;controles.tocar(k);atualizar();}};
      const up=(e:KeyboardEvent)=>{if(e.code==="Space"||e.code==="Enter"){e.preventDefault();e.stopPropagation();tecla=false;atualizar();}};
      const limparTudo=()=>{const id=dono;dono=null;tecla=false;if(id!==null&&el.hasPointerCapture(id))el.releasePointerCapture(id);atualizar();};
      const visibilidade=()=>{if(document.hidden)limparTudo();};
      el.addEventListener("pointerdown",press);el.addEventListener("pointerup",release);el.addEventListener("pointercancel",release);el.addEventListener("lostpointercapture",release);
      el.addEventListener("keydown",key);el.addEventListener("keyup",up);el.addEventListener("blur",limparTudo);
      window.addEventListener("blur",limparTudo);document.addEventListener("visibilitychange",visibilidade);
      limpar.push(()=>{
        el.removeEventListener("pointerdown",press);el.removeEventListener("pointerup",release);el.removeEventListener("pointercancel",release);el.removeEventListener("lostpointercapture",release);
        el.removeEventListener("keydown",key);el.removeEventListener("keyup",up);el.removeEventListener("blur",limparTudo);
        window.removeEventListener("blur",limparTudo);document.removeEventListener("visibilitychange",visibilidade);limparTudo();
      });
    }
    return()=>limpar.forEach(f=>f());
  },[controles,cfg.tamanho,cfg.canhoto,flutuante]);

  const botao=(ref:React.RefObject<HTMLButtonElement|null>,rotulo:string,letra:"A"|"B")=>(
    <button ref={ref} type="button" tabIndex={dormindo?-1:0} aria-label={rotulo} data-face={letra} className="ng-pad-face"><span aria-hidden className="ng-pad-letter">{letra}</span><span aria-hidden className="ng-pad-action">{rotulo}</span></button>
  );
  return <>
    <link rel="stylesheet" href="/games-player/gamepad-shell.css" precedence="default"/>
    <div className="ng-touch-shell" data-canhoto={cfg.canhoto?"sim":undefined} data-flutuante={flutuante?"":undefined} data-zona-toda={zonaToda&&flutuante?"":undefined} data-dormindo={dormindo?"":undefined} aria-hidden={dormindo||undefined}
      style={{"--ng-pad":TAM[cfg.tamanho]+"px","--ng-opacidade":cfg.opacidadeToque??.68} as React.CSSProperties}>
      <div ref={area} role="group" aria-label={dinamico?"Analógico flutuante":"Direcional"} className="ng-touch-dpad"
        data-dinamico={dinamico?"":undefined} data-analogico={cfg.estilo==="analogico"?"":undefined}>
        {dinamico?<span aria-hidden className="ng-stick-guia">∞</span>:SETAS.map(s=><span key={s.d} aria-hidden data-direcao={s.d}
          data-ativo={((s.d==="direita"&&ativa.eixoX>0)||(s.d==="esquerda"&&ativa.eixoX<0)||(s.d==="baixo"&&ativa.eixoY>0)||(s.d==="cima"&&ativa.eixoY<0))?"":undefined}>{s.s}</span>)}
        {cfg.estilo==="analogico"&&<span ref={base} aria-hidden className="ng-stick-base"><span ref={pino} className="ng-touch-stick" style={{transform:"translate(-50%, -50%)"}}/></span>}
      </div>
      {!flutuante&&<div className="ng-pad-engraving" aria-hidden><strong>NORD</strong><span>G A M E S</span></div>}
      <div className="ng-pad-buttons" role="group" aria-label="Botões de ação">{botao(botaoB,rotuloB,"B")}{botao(botaoA,rotuloA,"A")}</div>
    </div>
  </>;
}
