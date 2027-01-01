import type {CampoFut} from "../../../../utils/games/futebolArcade.ts";
import {criarRuido} from "../../../../utils/games/ruido.ts";
type RGB=readonly [number,number,number];
type Clima={alto:RGB;base:RGB;halo:RGB;sombra:RGB;semente:number;chave:string;recorte:string;ambiente:string;terra:string;refletor:string;intensidade:number;preenchimento:number;exposicao:number;cor:"neutro"|"frio"|"quente"|"noturno"};
export const CLIMA_FUTEBOL:Readonly<Record<CampoFut,Clima>>={
 gramado:{alto:[6,13,29],base:[40,78,91],halo:[236,229,172],sombra:[12,33,49],semente:1945,chave:"#f5e0b2",recorte:"#54c8ed",ambiente:"#a9c7c6",terra:"#263944",refletor:"#fff0bd",intensidade:2.8,preenchimento:1.40,exposicao:1.12,cor:"neutro"},
 society:{alto:[9,15,37],base:[50,47,104],halo:[255,169,93],sombra:[24,23,62],semente:4143,chave:"#ffcc9b",recorte:"#75a3ff",ambiente:"#a1b0e0",terra:"#263452",refletor:"#ffe2a6",intensidade:2.55,preenchimento:1.60,exposicao:1.06,cor:"frio"},
 praia:{alto:[31,20,48],base:[138,66,91],halo:[255,210,129],sombra:[48,32,64],semente:7919,chave:"#ffd9a2",recorte:"#bc9be9",ambiente:"#dcb7bb",terra:"#593d50",refletor:"#fff0bd",intensidade:2.85,preenchimento:1.1,exposicao:1.08,cor:"quente"},
};
export const TAM_CEU_FUT=[160,96] as const;
export const TAM_LUZ_FUT=[160,96] as const;
export const TAM_SOMBRA_FUT=48;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const byte=(v:number)=>Math.round(Math.max(0,Math.min(255,v)));
/** Procedural: textura de céu urbano, sem usar RNG de partidas ou ativos externos. */
export function pixelsCeuFutebol(campo:CampoFut){
 const c=CLIMA_FUTEBOL[campo],[w,h]=TAM_CEU_FUT,r=criarRuido(c.semente,.039,3),px=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/(w-1),v=y/(h-1),n=r(x,y),faixa=clamp(Math.pow(v,.62)+n*.055),halo=Math.exp(-((u-.76)**2*18+(v-.22)**2*38))*(campo==="praia"?.40:.17),nuvem=clamp(n+.1)*Math.sin(Math.PI*v)*12,i=(y*w+x)*4;
  for(let k=0;k<3;k++){const b=c.base[k]*(1-faixa)+c.alto[k]*faixa;px[i+k]=byte(b+(c.halo[k]-b)*halo+nuvem);}
  px[i+3]=255;
 }
 return px;
}
/** Dois fachos amplos nas laterais da quadra. Transparente, linhas e bola ficam à frente. */
export function pixelsLuzFutebol(campo:CampoFut){
 const c=CLIMA_FUTEBOL[campo],[w,h]=TAM_LUZ_FUT,r=criarRuido(c.semente+93,.061,2),px=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/(w-1),v=y/(h-1),gauss=(sx:number)=>Math.exp(-((u-sx)**2*12+(v-.68)**2*5)),l=clamp(Math.max(gauss(.10),gauss(.90))*.94+r(x,y)*.039),i=(y*w+x)*4;
  for(let k=0;k<3;k++)px[i+k]=byte(c.sombra[k]*(1-l)+c.halo[k]*l);
  px[i+3]=byte(14+Math.abs(l-.45)*90);
 }
 return px;
}
export function pixelsSombraFutebol(){
 const n=TAM_SOMBRA_FUT,p=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x/(n-1)*2-1,y/(n-1)*2-1),i=(y*n+x)*4;p[i+3]=byte(218*Math.pow(clamp(1-d),1.55));}
 return p;
}
