import {selecionarCampoValidadoWilddraw,type VersaoQualidadeCampoWilddraw} from "./auditoriaCampoWilddraw.ts";
// Campo em escala de jogo. Não importa nem depende da maquete do hub.
import { perfilCampoWilddraw, type TipoCampoWilddraw } from "./perfisCampoWilddraw.ts";
type P={x:number;y:number};
const mix=(v:number)=>{v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b);return ((v^(v>>>16))>>>0)/4294967296;};
const faixa=(t:number)=>Math.max(0,Math.min(1,t));
const suave=(x:number)=>{const v=faixa(x);return v*v*(3-2*v);};
const tipos:TipoCampoWilddraw[]=["claustro","riacho","desfiladeiro","terraços"];

function criarCampoBrutoWilddraw(semente:number,sentinela=false,bioma?:string){
  const acaso=(i:number)=>mix((semente^Math.imul(i+1,0x9e3779b9))>>>0);
  const perfil=perfilCampoWilddraw(bioma??"jardim"),jardim=bioma==="jardim";
  const opcoes=bioma?perfil.traçados:tipos;
  const tipo=sentinela?"claustro":opcoes[Math.floor(acaso(0)*opcoes.length)],aberto=tipo==="claustro";
  const horizontal=tipo==="terraços"||(tipo==="riacho"&&["sinos","nau","coral","caldeira"].includes(perfil.marco));
  const diagonal=tipo==="desfiladeiro"?(acaso(3)<.5?-.46:.46):0;
  const abertoAoMar=["nau","coral"].includes(perfil.marco);
  const estreito=["estantes","espelhos","caldeira"].includes(perfil.marco);
  const cota=["elevador","pomar","vidro","raizes"].includes(perfil.marco)?.83:
    ["estufa","mina","bastilha","cratera","arcoSal"].includes(perfil.marco)?.56:.32;
  const margem=abertoAoMar?2.18:estreito?1.06:tipo==="desfiladeiro"?1.85:tipo==="terraços"?1.45:1.25;
  const desvio=sentinela?(acaso(4)>.5?4.2:-4.2):(acaso(4)-.5)*3.4;
  const passoMax=horizontal?28:18;
  const pontes=[passoMax*(.23+.075*acaso(5)),passoMax*(.67+.09*acaso(9))];
  const meios=[{x:7.2+acaso(10)*2,y:6.1+acaso(11)*5},{x:19.4+acaso(12)*2,y:7.4+acaso(13)*4}];
  const centro={x:14,y:9};
  const arvoreDoPatio={x:4.9+acaso(1022)*1.1,y:5.95+acaso(9211)*1.2,r:.76};
  // O Jardim liga entrada, claustro e pátio alto com caminhos largos e curvos.
  const trilhasJardim=tipo==="claustro"
    ?[[2.8,13.7],[7.3,12.9],[11.1,9.4],[14.7,9.1],[17.7,11.3],[22.4,10.3],[26.6,7.1]]
    :tipo==="terraços"
      ?[[2.6,14.4],[6.1,13.6],[9.7,10.0],[11.8,8.0],[16.6,7.8],[19.4,4.5],[24.3,3.5],[26.6,5.7]]
      :[[2.3,12.4],[5.9,11.8],[9.4,10.5],[13.2,11.1],[17.4,8.1],[21.5,8.7],[26.1,6.8]];
  function pertoDeTrilha(x:number,y:number){
    for(let i=0;i<trilhasJardim.length-1;i++){
      const [ax,ay]=trilhasJardim[i],[bx,by]=trilhasJardim[i+1],dx=bx-ax,dy=by-ay;
      const t=faixa(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));
      if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<.92+Math.sin(i+t)*.22)return true;
    }
    return false;
  }
  // Estruturas usam as mesmas dimensões para o desenho e para a colisão.
  const marco=sentinela?null:aberto?{x:19.4,y:5.6,tipo:"rotunda" as const}
    :tipo==="desfiladeiro"?{x:5.6,y:5.2,tipo:"torre" as const}:null;
  const obstaculosTemplo=marco?(marco.tipo==="rotunda"
    ?Array.from({length:30},(_,i)=>{
      const a=i*Math.PI/15;
      return {x:marco.x+Math.cos(a)*2.03,y:marco.y+Math.sin(a)*2.03,r:.23,i};
    }).filter(c=>c.i>2&&c.i<27&&(c.i<13||c.i>17))
    :[{x:marco.x,y:marco.y,r:1.06,i:0}]):[];
  const obstaculos=jardim&&aberto&&!sentinela?[...obstaculosTemplo,{...arvoreDoPatio,i:40}]:obstaculosTemplo;
  function secao(x:number,y:number) {
    const t=horizontal?x:y;
    const amplitude=jardim?1.03:abertoAoMar?1.15:estreito?.28:.61;
    const onda=amplitude*Math.sin(t*(abertoAoMar?.25:.46)+acaso(6)*6)+.22*Math.sin(t*.96);
    const banda=(horizontal?y-9:x-14)+desvio+diagonal*(t-9)+onda;
    const ponte=Math.min(Math.abs(t-pontes[0]),Math.abs(t-pontes[1]));
    return {banda,ponte};
  }
  function borda(x:number,y:number){
    const recuo=jardim?.68:abertoAoMar?.80:estreito?.18:.39;
    const lx=.62+recuo*Math.sin(y*.47+acaso(7)*6), rx=27.40+recuo*Math.sin(y*.44+.80);
    const ly=.67+recuo*Math.sin(x*.43), ry=17.34+recuo*Math.sin(x*.38+acaso(8)*6);
    return Math.min(x-lx,rx-x,y-ly,ry-y);
  }
  function altura(x:number,y:number) {
    const ondula=.042*Math.sin(x*.72+y*.63)+.038*Math.sin(y*.7-x*.34);
    const volta=.82+.18*Math.sin((x-2)/7);
    const patamar=jardim
      ?(.28+.28*Number(tipo==="terraços"))*suave((7.1-y)/3.4)*suave((x-6.7)/4.4)
        +.27*suave((11.5-x)/4.1)*suave((12.4-y)/4.3)+.15*suave((x+y-26)/3.8)
      :cota*volta*suave((y-3.8)/3.6)*suave((15-x)/6)+cota*.58*suave((x+y-27)/5);
    if(aberto)return ondula+patamar+.12;
    const {banda,ponte}=secao(x,y);
    const vale=-.14+.37*suave((Math.abs(banda)-margem)/1.1);
    return ondula+vale+patamar+(ponte<2.22?.05*suave((2.22-ponte)/.6):0);
  }
  function classe(x:number,y:number):"borda"|"agua"|"ponte"|"trilha"|"terra"{
    if(borda(x,y)<0)return "borda";
    const {banda,ponte}=secao(x,y);
    if(!aberto&&Math.abs(banda)<margem)return ponte<1.9?"ponte":"agua";
    if(!aberto&&ponte<1.02)return "trilha";
    if(jardim){
      if(pertoDeTrilha(x,y))return "trilha";
      if(marco?.tipo==="rotunda"&&Math.abs(Math.hypot(x-marco.x,y-marco.y)-2.75)<.59)return "trilha";
      return "terra";
    }
    if(["estantes","espelhos","estufa","bastilha"].includes(perfil.marco)){
      const lado=Math.abs(x-centro.x),linha=Math.abs(y-centro.y);
      const galeria=Math.abs(lado-5.8)<.93||Math.abs(linha-4.15)<.86;
      if((lado<7.7&&linha<5.6&&galeria)||(lado<1.27&&linha<6.1))return "trilha";
    }else if(["mina","elevador","arcoSal","torreCinza","ossadas","cratera"].includes(perfil.marco)){
      const d=y-7.9-(x-14)*.21-.63*Math.sin(x*.31+acaso(11)*5);
      if(Math.abs(d)<1.14||Math.abs(x-6.4)<.74&&y<7.0||Math.abs(x-21.9)<.82&&y>10.8)return "trilha";
    }else if(abertoAoMar||["sinos","caldeira","pomar"].includes(perfil.marco)){
      const lado=Math.abs(banda);
      if(!aberto&&lado>margem+.38&&lado<margem+1.52&&ponte<5.8)return "trilha";
    }else if(aberto&&Math.abs(Math.hypot((x-centro.x)*.79,y-centro.y)-4.15)<.87)return "trilha";
    if(Math.abs(y-9-.94*Math.sin(x*.28+acaso(11)*8))<.91)return "trilha";
    if(meios.some(m=>Math.hypot(x-m.x,y-m.y)<1.74))return "trilha";
    return "terra";
  }
  function solo(x:number,y:number,r=0){
    if(borda(x,y)<r)return undefined;
    if(!aberto){
      const {banda,ponte}=secao(x,y);
      if(Math.abs(banda)<margem+r&&ponte>1.90-r)return undefined;
    }
    if(obstaculos.some(o=>(x-o.x)**2+(y-o.y)**2<(o.r+r)**2))return undefined;
    return altura(x,y);
  }
  if(solo(centro.x,centro.y,1.1)===undefined)centro.x=horizontal?14:8.5;
  if(solo(centro.x,centro.y,1.1)===undefined)centro.y=4.8;
  return {tipo,perfil,sentinela,semente,acaso,classe,solo,altura,secao,borda,centro,margem,pontes,horizontal,aberto,marco,obstaculos};
}
export type CampoPartidaWilddraw=ReturnType<typeof criarCampoBrutoWilddraw>;
export function criarCampoPartidaWilddraw(semente:number,sentinela=false,bioma?:string,versao:VersaoQualidadeCampoWilddraw=1):CampoPartidaWilddraw {
  return selecionarCampoValidadoWilddraw(semente,s=>criarCampoBrutoWilddraw(s,sentinela,bioma),versao,bioma??"jardim").campo;
}
export function contornoCampoWilddraw():P[][]{
  return [[{x:.5,y:.5},{x:27.5,y:.5},{x:27.5,y:17.5},{x:.5,y:17.5}]];
}
