
import { COR_RARIDADE, RARIDADE_LIMIAR, type CartaLimiar } from "../../../../utils/games/cartasLimiar.ts";
import { iconeCartaLimiar } from "../../../../utils/games/iconesLimiar.ts";

/** Illustration uses the original individual silhouettes, with a hand-drawn scene and
 * beveled enamel in each discipline. Local, deterministic and independent of gameplay RNG. */
type Escola = "metal" | "pulso" | "astro" | "natureza" | "elixir" | "familiar" | "arcano" | "vento" | "guarda";
const escolas: Record<Escola, readonly string[]> = {
  metal: ["quartzo","bigorna","titã","fratura","rocha","espectro","escrita","têmpera","duplo","triagem","dança","lacerto","labate","lferido","rompe"],
  pulso: ["espelho","meridiano","olho","leque","veloz","frente","reflete","tras","longa","ramo","sequência"],
  astro: ["constelacao","trama","eclipse","tresceu","chuva","orbprisma","orbconst","cometa","luaalta","quedaabate","obrasa","oraio","oveneno","ogelo","ocura"],
  natureza: ["raizfund","fungo","nutre","fonte","recipiente","pomos","pulso","sangue","orvalho","respira","recolhe","coleciona"],
  elixir: ["limpa","frascos","frascofuria","tbrasa","traio","tveneno","tgelo","lpoção"],
  familiar: ["regente","faroleiro","coro","peteco","raçafam","pbrasa","praio","pveneno","pgelo"],
  arcano: ["trindade","erosao","solalto","tormenta","inverno","silencio","retorno","dado","brasa","raio","veneno","gelo","acordo"],
  vento: ["vinculo","janela","colibri","mare","brisa","ventania","asa","seda","trilha","colado"],
  guarda: ["umbral","imóvel","refúgio","golpebaixo","fechadura","sentinela","quina"],
};
const disciplina = new Map(Object.entries(escolas).flatMap(([escola, ids])=>ids.map(id=>[id, escola as Escola] as const)));
/** Layer paths live in an 80x80 illustration field, not in the small old 24px icon. */
const fundos: Record<Escola, string> = {
  metal:"M5 64 16 43 27 59 40 33 52 58 64 39 75 64M12 66l8-48 9 16m41 32-8-48-9 16M17 68h46",
  pulso:"M7 55Q34 12 72 22M5 61Q35 18 73 28M25 70 66 10m-6 2 8-5 1 9M8 46l11-4M58 44l15-8",
  astro:"M7 53C-2 27 82 0 74 31S2 82 7 53ZM9 23C24 1 85 32 70 54S-4 46 9 23ZM11 70 16 65 21 70 16 75ZM59 8l5-5 5 5-5 5Z",
  natureza:"M7 75Q5 43 26 24M73 75Q75 43 54 24M6 57Q11 42 23 54Q14 64 6 57ZM74 57Q69 42 57 54Q66 64 74 57ZM9 36Q6 19 22 25Q24 38 9 36ZM71 36Q74 19 58 25Q56 38 71 36ZM20 72Q40 63 60 72",
  elixir:"M13 65h54M8 67Q21 57 40 65T72 67M11 30V11h17v19l-8 11-9-11m41 0V11h17v19l-8 11-9-11M9 72l3 3m53 0 4-3",
  familiar:"M40 63C20 29 8 18 3 13c20 0 32 11 37 21 5-10 17-21 37-21-5 5-17 16-37 50ZM7 25l17 7-9-13m58 6-17 7 9-13M14 55l15-4m22 0 15 4",
  arcano:"M40 4 72 22v36L40 76 8 58V22ZM40 13l24 14v26L40 67 16 53V27ZM9 39l62 2M40 7v6m0 54v6M16 13l6 6m42-6-6 6",
  vento:"M4 26Q23 12 46 23T74 17M2 48Q21 32 41 41T77 36M8 58Q30 48 50 58T72 51M24 69Q36 60 53 67",
  guarda:"M8 16 40 5 72 16v28q0 22-32 32Q8 66 8 44ZM16 22 40 14l24 8v22q0 15-24 23Q16 59 16 44ZM8 44h9m46 0h9",
};
const hash=(id:string)=>Array.from(id).reduce((n,ch)=>Math.imul(n^ch.codePointAt(0)!,16777619)>>>0,2166136261);
export function artePoderWilddraw(carta: CartaLimiar) {
  const glifo=iconeCartaLimiar(carta.id);
  const escola=disciplina.get(carta.id)??"arcano";
  const semente=hash(carta.id);
  return {escola,glifo,fundo:fundos[escola],semente,
    centelhas:Array.from({length:6},(_,i)=>({x:i%2===0?7+(semente>>>(i*4)&7):65+(semente>>>(i*4)&7),y:14+((semente>>>(i*3))&15)+i*8,r:0.8+((semente>>>(i*2))&3)*.32}))};
}
const ns="http://www.w3.org/2000/svg";
function noSvg<K extends keyof SVGElementTagNameMap>(nome:K,attrs:Record<string,string|number>={}){
  const n=document.createElementNS(ns,nome);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
  return n;
}
let montagem=0;
/** The SVG IDs are instance-scoped; duplicated powers in host/guest panels do not collide. */
export function desenharArtePoderWilddraw(carta:CartaLimiar):SVGSVGElement{
  const a=artePoderWilddraw(carta),prefixo="wd-arte-"+(++montagem);
  const url=(id:string)=>"url(#"+prefixo+id+")";
  const svg=noSvg("svg",{viewBox:"0 0 80 80","aria-hidden":"true",focusable:"false",class:"wilddraw-poder-arte", "data-escola":a.escola});
  svg.style.setProperty("--poder-cor",a.glifo.cor);
  svg.style.setProperty("--poder-tempo",3.5+(a.semente%13)*.13+"s");
  const defs=noSvg("defs");
  const fundo=noSvg("radialGradient",{id:prefixo+"fundo",cx:"50%",cy:"45%",r:"66%"});
  for(const [offset,cor,opacidade] of [["0%","#3a3024",1],["42%",a.glifo.cor,.25],["100%","#100e17",1]] as const)
    fundo.append(noSvg("stop",{offset,"stop-color":cor,"stop-opacity":opacidade}));
  const esmalte=noSvg("linearGradient",{id:prefixo+"esmalte",x1:".18",y1:"0",x2:".8",y2:"1"});
  esmalte.append(noSvg("stop",{offset:"0%","stop-color":"#fff9db"}),noSvg("stop",{offset:"38%","stop-color":a.glifo.cor}),noSvg("stop",{offset:"78%","stop-color":a.glifo.cor}),noSvg("stop",{offset:"100%","stop-color":"#9c7149"}));
  const cobre=noSvg("linearGradient",{id:prefixo+"cobre",x1:"0",y1:"0",x2:".85",y2:"1"});
  cobre.append(noSvg("stop",{offset:"0%","stop-color":"#f7db9d"}),noSvg("stop",{offset:"42%","stop-color":"#5a4935"}),noSvg("stop",{offset:"68%","stop-color":"#a78b61"}),noSvg("stop",{offset:"100%","stop-color":"#322a26"}));
  defs.append(fundo,esmalte,cobre);svg.append(defs);
  svg.append(noSvg("rect",{x:2,y:2,width:76,height:76,rx:14,fill:"#15141b",stroke:url("cobre"),"stroke-width":1.4}),
    noSvg("rect",{x:5,y:5,width:70,height:70,rx:11,fill:url("fundo"),stroke:"#877354","stroke-opacity":.65}),
    noSvg("circle",{cx:40,cy:40,r:30,fill:"#120e18","fill-opacity":.32,stroke:a.glifo.cor,"stroke-opacity":.23,"stroke-width":.7}));
  const cenografia=noSvg("g",{class:"wilddraw-poder-cenario",fill:"none",stroke:a.glifo.cor,"stroke-opacity":.48,"stroke-width":.85,"stroke-linecap":"round","stroke-linejoin":"round"});
  cenografia.append(noSvg("path",{d:a.fundo}));
  svg.append(cenografia);
  const aura=noSvg("g",{class:"wilddraw-poder-aura",fill:"none",stroke:a.glifo.cor,"stroke-width":.6});
  aura.append(noSvg("circle",{cx:40,cy:40,r:27,"stroke-dasharray":"1.5 5 12 8","stroke-opacity":.65}),noSvg("circle",{cx:40,cy:40,r:33,"stroke-dasharray":"2 11 2 9","stroke-opacity":.45}));
  svg.append(aura);
  const brilho=noSvg("g",{class:"wilddraw-poder-centelhas",fill:a.glifo.cor});
  for(const p of a.centelhas)brilho.append(noSvg("path",{d:`M${p.x} ${p.y-p.r*2}l${p.r} ${p.r*2} ${-p.r} ${p.r*2} ${-p.r} ${-p.r*2}Z`}));
  svg.append(brilho);
  const sil=noSvg("g",{class:"wilddraw-poder-silhueta",fill:"none","stroke-linecap":"round","stroke-linejoin":"round"});
  const figura=noSvg("g",{transform:"translate(10 10) scale(2.5)"});
  // Three engraved passes: casting, dark enamel bevel, polished inner highlights.
  for(const d of a.glifo.paths){
    figura.append(noSvg("path",{d,stroke:"#070b12","stroke-width":3,transform:"translate(0 .65)",fill:"#080a1466"}),
      noSvg("path",{d,stroke:a.glifo.cor,"stroke-width":2.1,"stroke-opacity":.35}),
      noSvg("path",{d,stroke:url("esmalte"),"stroke-width":1.25,fill:"#fff8dc09"}));
  }
  sil.append(figura);svg.append(sil);
  svg.append(noSvg("path",{d:"M12 18V12h6m44 0h6v6m0 44v6h-6m-44 0h-6v-6",fill:"none",stroke:url("cobre"),"stroke-width":1.4,"stroke-linecap":"round"}));
  return svg;
}

/** Buttons are shared by the arena and the visual fixture. Input/multiplayer authority stays in the motor. */
export function criarCartaoPoderWilddraw(carta:CartaLimiar,selecionada:boolean,espelho:boolean,escolher:()=>void){
  const b=document.createElement("button");
  b.type="button";b.setAttribute("aria-pressed",String(selecionada));
  b.className="wilddraw-evolucao-carta";b.style.setProperty("--raridade-carta",COR_RARIDADE[carta.raro]);
  const parte=(classe:string,texto="")=>{const d=document.createElement("div");d.className="wilddraw-evolucao-"+classe;d.textContent=texto;return d;};
  const identidade=parte("identidade"),acao=parte("escolher",espelho?"A · confirmar":"Escolher");
  acao.setAttribute("aria-hidden","true");
  identidade.append(desenharArtePoderWilddraw(carta),parte("nome",carta.nome),parte("raridade",RARIDADE_LIMIAR[carta.raro]));
  b.append(identidade,parte("regra",carta.texto),acao);
  b.disabled=espelho;b.onclick=escolher;
  return b;
}