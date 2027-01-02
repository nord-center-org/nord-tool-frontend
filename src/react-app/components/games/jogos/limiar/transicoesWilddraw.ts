import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw";
import "./TransicoesWilddraw.css";

const ativas=new WeakMap<Element,Animation>();
const passagens=new WeakMap<HTMLElement,()=>void>();
const CURVA="cubic-bezier(.2,.75,.25,1)";

function animar(el:Element,frames:Keyframe[],duracao:number,aoFinalizar?:()=>void){
  ativas.get(el)?.cancel();
  if(typeof el.animate!=="function"){aoFinalizar?.();return ()=>{};}
  const a=el.animate(frames,{duration:duracao,easing:CURVA,fill:"both"});
  ativas.set(el,a);
  let ativo=true;
  const cancelar=()=>{ativo=false;a.cancel();if(ativas.get(el)===a)ativas.delete(el);};
  void a.finished.then(()=>{
    if(!ativo||ativas.get(el)!==a)return;
    cancelar();
    aoFinalizar?.();
  }).catch(()=>{});
  return cancelar;
}

/** Anima o elemento existente (não recria a tela, não altera a caixa nem o foco). */
export function entradaPainelWilddraw(el:Element,direcao=0){
  return animar(el,[
    {opacity:.56,transform:`translate3d(${Math.sign(direcao)*11}px,7px,0) scale(.995)`},
    {opacity:1,transform:"translate3d(0,0,0) scale(1)"},
  ],280);
}
export function chegadaMaqueteWilddraw(el:Element,direcao=0){
  return animar(el,[
    {opacity:.58,transform:`translate3d(${Math.sign(direcao)*9}px,4px,0) scale(.988)`},
    {opacity:1,transform:"translate3d(0,0,0) scale(1)"},
  ],360);
}
export function fecharLivroWilddraw(el:HTMLDialogElement,aoFinalizar:()=>void){
  el.dataset.fechando="true";
  return animar(el,[{opacity:1,transform:"translate3d(0,0,0) scale(1)"},
    {opacity:0,transform:"translate3d(0,7px,0) scale(.97)"}],180,aoFinalizar);
}

export type TemaAnteriorWilddraw={fundo:string;parede:string};
export function lerFundoWilddraw(host:HTMLElement):TemaAnteriorWilddraw{
  return {fundo:getComputedStyle(host).backgroundColor,parede:getComputedStyle(host,"::before").background};
}
export function transicaoFundoWilddraw(host:HTMLElement,tema:TemaAnteriorWilddraw){
  host.querySelector(".wd-fundo-anterior")?.remove();
  const camada=document.createElement("div");camada.className="wd-fundo-anterior";
  camada.setAttribute("aria-hidden","true");camada.style.background=tema.parede;camada.style.backgroundColor=tema.fundo;
  host.prepend(camada);
  const cancelar=animar(camada,[{opacity:1},{opacity:0}],360,()=>camada.remove());
  return ()=>{cancelar();camada.remove();};
}

export type DadosTravessiaWilddraw={
  origem?:string;destino?:string;titulo?:string;aoPico?:()=>void;aoFinalizar?:()=>void;
};
/** Passagem de bioma reutilizável pelo motor. Se a troca já foi aplicada,
 * basta chamar sem aoPico; o cenário emerge pelo brilho do portal.
 * O callback opcional do pico é executado uma vez, não altera regras do jogo. */
export function transicaoBiomaWilddraw(host:HTMLElement,dados:DadosTravessiaWilddraw={}):()=>void{
  passagens.get(host)?.();
  const destino=BIOMAS_WILDDRAW.find(b=>b.id===dados.destino||b.jogavel===dados.destino);
  const origem=BIOMAS_WILDDRAW.find(b=>b.id===dados.origem||b.jogavel===dados.origem);
  const el=document.createElement("div");el.className="wd-bioma-passagem";
  el.setAttribute("aria-hidden","true");
  el.style.setProperty("--wd-passagem-nevoa",destino?.nevoa??"#9ccfc0");
  el.style.setProperty("--wd-passagem-fundo",origem?.fundo??"#213b33");
  const runa=document.createElement("span");runa.className="wd-bioma-passagem-runa";runa.textContent="✦";el.appendChild(runa);
  if(dados.titulo||destino){const t=document.createElement("div");t.className="wd-bioma-passagem-texto";
    const d=document.createElement("strong");d.textContent=dados.titulo??"Nova travessia";t.append(d);
    if(destino){const n=document.createElement("small");n.textContent=destino.nome;t.append(n);}el.append(t);
  }
  host.appendChild(el);
  let ativo=true,pico=false,timer:number|undefined,limite:number|undefined;
  const dispararPico=()=>{if(ativo&&!pico){pico=true;dados.aoPico?.();}};
  if(dados.aoPico)timer=window.setTimeout(dispararPico,170);
  const limpar=()=>{if(!ativo)return;ativo=false;if(timer!==undefined)clearTimeout(timer);if(limite!==undefined)clearTimeout(limite);a?.cancel();el.remove();if(passagens.get(host)===limpar)passagens.delete(host);};
  const terminar=()=>{if(!ativo)return;dispararPico();limpar();dados.aoFinalizar?.();};
  const a=typeof el.animate==="function"?el.animate(dados.aoPico?
    [{opacity:0},{opacity:.92,offset:.4},{opacity:.8,offset:.55},{opacity:0}]:
    [{opacity:.86},{opacity:.72,offset:.22},{opacity:0}],{duration:420,easing:"ease-out",fill:"both"}):undefined;
  passagens.set(host,limpar);
  if(a)void a.finished.then(terminar).catch(()=>{});
  // A animação da interface nunca condiciona o estado da partida.
  limite=window.setTimeout(terminar,460);
  return limpar;
}
