import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Gamepad2 } from "lucide-react";
import { carregarConfigCache, gamepadDoP1, gamepadsConectados, lerGamepad, telaDeToque } from "./games/entrada/entrada";
import { disparoMenu, notaFoco, type DirecaoMenu, type SegurandoMenu } from "@/react-app/utils/games/navegacaoGamepadCentral";
import { entradaAtual, iniciarEntrada, registrarEntrada } from "@/react-app/utils/games/entradaAtiva";
import "./NavegacaoEntradaGlobal.css";

const FOCAVEIS="a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex='-1'])";
const SELETOR_MODAL="dialog[open],[role=dialog],[aria-modal=true],[role=alertdialog],[data-voltar-painel]";
const ACOES=["cima","baixo","esquerda","direita","a","b"] as const;
type Acao=typeof ACOES[number];

function visivel(el:HTMLElement){
  if(el.closest("[inert],[hidden],[aria-hidden='true'],[aria-disabled='true'],dialog:not([open])"))return false;
  const r=el.getBoundingClientRect(),c=getComputedStyle(el);
  return r.width>2&&r.height>2&&c.visibility!=="hidden"&&c.display!=="none";
}
function escopo():HTMLElement|null{
  if(document.activeElement instanceof HTMLIFrameElement)return null;
  const modais=Array.from(document.querySelectorAll<HTMLElement>(SELETOR_MODAL)).filter(el=>visivel(el)&&(el.dataset.voltarPainel!=="mobile"||matchMedia("(max-width: 767px)").matches));
  const modal=modais.filter(el=>{try{return el.matches(":modal");}catch{return false;}}).at(-1)??modais.at(-1);
  if(modal)return modal.closest("[data-gamepad-proprio]")&&!modal.hasAttribute("data-nord-gamepad-modal")?null:modal;
  if(Array.from(document.querySelectorAll<HTMLElement>("[data-gamepad-proprio]")).some(el=>visivel(el)&&(!el.hasAttribute("data-gamepad-foco")||el.contains(document.activeElement))))return null;
  const arena=Array.from(document.querySelectorAll<HTMLElement>("[data-games-arena]")).find(visivel);
  if(arena)return arena.querySelector<HTMLElement>("[data-nord-menu-pausa]")??null;
  // A biblioteca está dentro do Layout: o menu lateral e demais ações do NordTool
  // precisam continuar navegáveis. Somente um menu de jogo sobreposto restringe o foco.
  const raiz=Array.from(document.querySelectorAll<HTMLElement>("[data-nord-menu]")).filter(visivel).at(-1);
  return raiz??document.getElementById("root");
}
function focar(el:HTMLElement){
  el.focus({preventScroll:true});el.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});
}
/** Ajusta o campo focado sem transformar a direção num clique/submit. */
function ajustarCampo(el:HTMLElement,passo:number,circular=false){
  if(el instanceof HTMLSelectElement){
    if(el.multiple)return false;
    const n=el.options.length;if(!n)return true;
    let i=el.selectedIndex;
    for(let t=0;t<n;t++){
      i+=passo;if(circular)i=(i+n)%n;
      if(i<0||i>=n)break;
      const opt=el.options[i];
      if(opt.disabled||opt.closest("optgroup[disabled]"))continue;
      if(i!==el.selectedIndex){Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"selectedIndex")?.set?.call(el,i);el.dispatchEvent(new Event("change",{bubbles:true}));}
      break;
    }
    return true;
  }
  if(el instanceof HTMLInputElement&&el.type==="range"){
    if(el.readOnly||el.disabled)return true;
    const antes=el.value;
    try{if(passo>0)el.stepUp();else el.stepDown();}catch{
      const min=el.min===""?0:Number(el.min),max=el.max===""?100:Number(el.max);
      if(Number.isFinite(min)&&Number.isFinite(max)&&max>min)Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set?.call(el,String(Math.max(min,Math.min(max,el.valueAsNumber+passo*(max-min)/100))));
    }
    if(el.value!==antes){el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));}
    return true;
  }
  return false;
}
function listaCombo(el:HTMLElement){
  if(el.getAttribute("role")!=="combobox"||el.getAttribute("aria-expanded")!=="true")return null;
  const lista=document.getElementById(el.getAttribute("aria-controls")??"");
  return lista?.getAttribute("role")==="listbox"&&visivel(lista)?lista:null;
}
function teclaDoCombo(el:HTMLElement,tecla:"ArrowUp"|"ArrowDown"|"Escape"){
  el.dispatchEvent(new KeyboardEvent("keydown",{key:tecla,code:tecla,bubbles:true,cancelable:true}));
}
function trocarAba(el:HTMLElement,direcao:DirecaoMenu){
  if(el.getAttribute("role")!=="tab"||(direcao!=="direita"&&direcao!=="esquerda"))return false;
  const grupo=el.closest("[role=tablist]");
  if(!grupo)return false;
  const abas=Array.from(grupo.querySelectorAll<HTMLElement>("[role=tab]")).filter(t=>visivel(t)&&!t.matches(":disabled"));
  // O tablist de foco móvel tem uma única parada de Tab; as setas alternam suas abas reais.
  if(!abas.some(t=>t.tabIndex<0)||abas.length<2)return false;
  const i=abas.indexOf(el);if(i<0)return false;
  const alvo=abas[(i+(direcao==="direita"?1:-1)+abas.length)%abas.length];
  alvo.click();focar(alvo);return true;
}
function mover(raiz:HTMLElement,direcao:DirecaoMenu){
  const lista=Array.from(raiz.querySelectorAll<HTMLElement>(FOCAVEIS)).filter(el=>el.tabIndex>=0&&visivel(el));
  const atual=document.activeElement instanceof HTMLElement&&lista.includes(document.activeElement)?document.activeElement:null;
  if(!atual){
    const primeiro=lista.find(el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;})??lista[0];
    if(primeiro)focar(primeiro);return;
  }
  if(trocarAba(atual,direcao))return;
  if((direcao==="cima"||direcao==="baixo")&&listaCombo(atual)){teclaDoCombo(atual,direcao==="cima"?"ArrowUp":"ArrowDown");return;}
  if((direcao==="esquerda"||direcao==="direita")&&ajustarCampo(atual,direcao==="esquerda"?-1:1))return;
  let melhor:HTMLElement|null=null,menor=Infinity;
  for(const el of lista){if(el===atual||el.contains(atual)||atual.contains(el))continue;
    const nota=notaFoco(atual.getBoundingClientRect(),el.getBoundingClientRect(),direcao);
    if(nota<menor){menor=nota;melhor=el;}}
  if(melhor)focar(melhor);
}
function confirmar(raiz:HTMLElement){
  const el=document.activeElement;
  if(!(el instanceof HTMLElement)||!raiz.contains(el)||!visivel(el)){mover(raiz,"baixo");return;}
  const combo=listaCombo(el);
  if(combo){
    const opt=document.getElementById(el.getAttribute("aria-activedescendant")??"");
    if(opt?.getAttribute("role")==="option"&&combo.contains(opt)&&visivel(opt)){
      const controle=opt.querySelector<HTMLElement>("button:not([disabled])")??opt;
      if(visivel(controle))controle.click();
    }
    return;
  }
  // Campos editáveis conservam seu comportamento nativo. Nunca sintetizar Enter/submit.
  if(el instanceof HTMLSelectElement){ajustarCampo(el,1,true);
  }else if(el.matches("button,a[href],summary,input[type=checkbox],input[type=radio],[role=button][tabindex]")&&!el.matches(":disabled"))el.click();
  else el.focus();
}
function voltar(raiz:HTMLElement,onVoltar:()=>void){
  const atual=document.activeElement;if(atual instanceof HTMLElement&&raiz.contains(atual)&&listaCombo(atual)){teclaDoCombo(atual,"Escape");return;}
  if(raiz instanceof HTMLDialogElement&&raiz.open){
    const dialog=raiz as HTMLDialogElement&{requestClose?:()=>void};
    if(typeof dialog.requestClose==="function")dialog.requestClose();
    else if(dialog.dispatchEvent(new Event("cancel",{cancelable:true})))dialog.close();
  }else if(raiz.matches(SELETOR_MODAL+",[data-nord-menu],[data-nord-menu-pausa]")){
    const botoes=Array.from(raiz.querySelectorAll<HTMLButtonElement>("button[data-voltar-fechar],button[aria-label],button[title]")).filter(b=>visivel(b)&&!b.disabled&&!(b.form&&b.type==="submit")&&(!b.closest(SELETOR_MODAL)||b.closest(SELETOR_MODAL)===raiz));
    const fechar=botoes.find(b=>b.hasAttribute("data-voltar-fechar"))??botoes.find(b=>/^fechar(?:\s+(?:menu|painel|controles|(?:o |a )?(?:modal|janela|editor)|pr[ée]via))?(?: \(Esc\))?$/i.test((b.getAttribute("aria-label")??b.title).trim()));
    if(fechar)fechar.click();else raiz.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true}));
  }else onVoltar();
}
/** Uma única navegação compartilhada fora de gameplay. O leitor de cada jogo continua dono de sua arena. */
export default function NavegacaoEntradaGlobal(){
  const navegar=useNavigate(),loc=useLocation();
  const rota=useRef(loc);rota.current=loc;
  const navegarRef=useRef(navegar);navegarRef.current=navegar;
  const [aviso,setAviso]=useState("");
  const [modo,setModo]=useState(entradaAtual);
  useEffect(()=>{
    iniciarEntrada(telaDeToque(),gamepadsConectados().length);setModo(entradaAtual());
    let timerAviso=0,padAnterior:number|null=null,raizAnterior:HTMLElement|null=null,acaoAnterior="";
    const segurando=new Map<Acao,SegurandoMenu>();
    const atualizarModo=()=>setModo(entradaAtual());
    const mudou=()=>{
      registrarEntrada({tipo:"pad-conexao",quantidade:gamepadsConectados().length});atualizarModo();
      setAviso(gamepadsConectados().length?gamepadsConectados().length+" controle(s) conectado(s)":"Controle desconectado");
      window.clearTimeout(timerAviso);timerAviso=window.setTimeout(()=>setAviso(""),2800);
    };
    const pointer=(e:PointerEvent)=>{if(e.type==="pointermove"&&(e.pointerType!=="mouse"||(!e.movementX&&!e.movementY)))return;
      registrarEntrada({tipo:e.pointerType==="touch"?"touch":"desktop"});atualizarModo();};
    const tecla=(e:KeyboardEvent)=>{if(e.isTrusted){registrarEntrada({tipo:"desktop"});atualizarModo();}};
    window.addEventListener("gamepadconnected",mudou);window.addEventListener("gamepaddisconnected",mudou);
    window.addEventListener("pointerdown",pointer,true);window.addEventListener("pointermove",pointer,true);window.addEventListener("keydown",tecla,true);
    const t=window.setInterval(()=>{
      if(document.hidden||!document.hasFocus()){padAnterior=null;raizAnterior=null;acaoAnterior="";segurando.clear();return;}
      const pads=gamepadsConectados();registrarEntrada({tipo:"pad-conexao",quantidade:pads.length});atualizarModo();
      const padDaCentral=document.querySelector<HTMLElement>("[data-nord-p1]")?.dataset.nordP1;
      const id=padDaCentral!==undefined?(pads.some(p=>String(p.indice)===padDaCentral)?Number(padDaCentral):null):gamepadDoP1();
      const estado=id===null?null:lerGamepad(id,carregarConfigCache()),raiz=escopo();
      if(!estado){padAnterior=null;raizAnterior=null;acaoAnterior="";segurando.clear();return;}
      const atual=[estado.direcao,estado.a&&"a",estado.b&&"b",estado.pausa&&"start"].filter(Boolean).join(":");
      if(atual&&atual!==acaoAnterior){registrarEntrada({tipo:"pad-acao"});atualizarModo();}
      acaoAnterior=atual;
      if(!raiz){raizAnterior=null;segurando.clear();return;}
      const agora=performance.now(),novo=padAnterior!==id||raizAnterior!==raiz;
      padAnterior=id;raizAnterior=raiz;if(novo)segurando.clear();
      let primeira:Acao|undefined;
      for(const a of ACOES){
        const apertado=a==="a"?estado.a:a==="b"?estado.b:estado.direcao===a;
        if(!apertado){segurando.delete(a);continue;}
        if(novo){segurando.set(a,{desde:agora,ultimo:agora});continue;}
        const x=disparoMenu(segurando.get(a),agora,a!=="a"&&a!=="b");
        segurando.set(a,x.estado);if(x.disparar&&primeira===undefined)primeira=a;
      }
      if(entradaAtual()!=="gamepad")return;
      if(primeira==="a")confirmar(raiz);
      else if(primeira==="b")voltar(raiz,()=>{
        const l=rota.current;
        const q=new URLSearchParams(l.search);
        if(l.pathname==="/gestao/games"&&(q.has("aba")||q.has("jogo"))){q.delete("aba");q.delete("jogo");navegarRef.current(l.pathname+(q.size?"?"+q:""));return;}
        if(typeof history.state?.idx==="number"&&history.state.idx>0)navegarRef.current(-1);
        else if(l.pathname!=="/"&&l.pathname!=="/login")navegarRef.current("/");
      });
      else if(primeira)mover(raiz,primeira);
    },50);
    return()=>{clearInterval(t);clearTimeout(timerAviso);window.removeEventListener("gamepadconnected",mudou);window.removeEventListener("gamepaddisconnected",mudou);window.removeEventListener("pointerdown",pointer,true);window.removeEventListener("pointermove",pointer,true);window.removeEventListener("keydown",tecla,true);delete document.documentElement.dataset.nordEntrada;};
  },[]);
  return modo==="gamepad"?<aside className="nord-entrada-prompts" aria-live={aviso?"polite":"off"}><Gamepad2 size={14} aria-hidden/>{aviso||"D-pad / analógico: navegar · A confirmar · B voltar"}</aside>:null;
}
