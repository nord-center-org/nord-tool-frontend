import { useEffect, useRef, type RefObject } from "react";
import {entradaAtual} from "@/react-app/utils/games/entradaAtiva";
import {atualizarHubLocal,indiceVinculado} from "../games/entrada/distribuicaoLocal";
import {carregarConfigCache,gamepadDoP1,lerGamepad} from "../games/entrada/entrada";

/** Estado dos controles (teclado + joystick), lido a cada quadro pelo jogo. */
export interface Controles {
  teclas: Set<string>;
  joystick: { x: number; y: number };
  pularToque: boolean;
  descerToque:boolean;
  pad:{x:number;y:number;a:boolean};
  /** Incrementa a cada E/Enter (ação "jogar" na porta). */
  interagir: number;
}

const ehCampo = (el: EventTarget | null) => {
  const t = el as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable || !!t.closest?.("button,a,[role=button]"));
};

const MAPA: Record<string, string> = {
  a: "esq", arrowleft: "esq", d: "dir", arrowright: "dir", w: "pular", arrowup: "pular", " ": "pular", s: "descer", arrowdown: "descer",
};

/** Teclado: A/D (ou setas) andam, W/espaço pulam, S desce do puleiro, E/Enter interage. */
export function useControles(ativo: boolean, canvas?:RefObject<HTMLCanvasElement|null>) {
  const ref = useRef<Controles>({ teclas: new Set(), joystick: { x: 0, y: 0 }, pularToque: false, descerToque:false, pad:{x:0,y:0,a:false}, interagir: 0 });
  useEffect(() => {
    if (!ativo) return;
    const baixo = (e: KeyboardEvent) => {
      if (ehCampo(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (MAPA[k]) { ref.current.teclas.add(MAPA[k]); e.preventDefault(); }
      if ((k === "e" || k === "enter") && !e.repeat) ref.current.interagir++;
    };
    const cima = (e: KeyboardEvent) => { const k = MAPA[e.key.toLowerCase()]; if (k) ref.current.teclas.delete(k); };
    const limpar = () => {ref.current.teclas.clear();ref.current.pad={x:0,y:0,a:false};ref.current.joystick={x:0,y:0};ref.current.pularToque=false;ref.current.descerToque=false;};
    let anterior:number|null=null,token:string|undefined,b=false,start=false,neutro=false;
    const timer=window.setInterval(()=>{
      const dono=canvas?.current;
      // O jogo só é dono do controle quando o canvas está focado; o restante da página continua navegável.
      if(!dono||document.activeElement!==dono||document.hidden||!document.hasFocus()){
        ref.current.pad={x:0,y:0,a:false};anterior=null;token=undefined;b=start=neutro=false;return;
      }
      const pads=atualizarHubLocal();
      if(!token){const preferido=gamepadDoP1();token=(pads.find(p=>!p.pendente&&p.index===preferido)??pads.find(p=>!p.pendente))?.token;}
      const id=indiceVinculado(token,undefined),p=id===null?null:lerGamepad(id,carregarConfigCache());
      if(id!==anterior){anterior=id;b=start=neutro=false;ref.current.pad={x:0,y:0,a:false};}
      if(!p){ref.current.pad={x:0,y:0,a:false};return;}
      if(!neutro){
        if(!p.a&&!p.b&&!p.pausa&&!p.direcao)neutro=true;
        return;
      }
      if(entradaAtual()!=="gamepad"){ref.current.pad={x:0,y:0,a:false};return;}
      const x=p.eixoX??(p.direcao==="direita"?1:p.direcao==="esquerda"?-1:0);
      const y=p.eixoY??(p.direcao==="baixo"?1:p.direcao==="cima"?-1:0);
      ref.current.pad={x,y,a:p.a};
      if(p.b&&!b)ref.current.interagir++;
      if(p.pausa&&!start){dono.blur();ref.current.pad={x:0,y:0,a:false};}
      b=p.b;start=p.pausa;
    },33);
    window.addEventListener("keydown", baixo);
    window.addEventListener("keyup", cima);
    window.addEventListener("blur", limpar);
    return () => { window.removeEventListener("keydown", baixo); window.removeEventListener("keyup", cima); window.removeEventListener("blur", limpar); window.clearInterval(timer);limpar(); };
  }, [ativo,canvas]);
  return ref;
}

/** Entrada do jogador neste quadro. */
export function lerEntrada(c: Controles) {
  const t = c.teclas;
  const dirTeclado = (t.has("dir") ? 1 : 0) - (t.has("esq") ? 1 : 0);
  const dir = dirTeclado !== 0 ? dirTeclado : Math.abs(c.joystick.x) > 0.25 ? c.joystick.x : c.pad.x;
  return {
    dir,
    pular: t.has("pular") || c.pularToque || c.pad.a || c.pad.y < -.65 || c.joystick.y < -0.65,
    descer: t.has("descer") || c.descerToque || c.pad.y > .65 || c.joystick.y > 0.65,
  };
}
