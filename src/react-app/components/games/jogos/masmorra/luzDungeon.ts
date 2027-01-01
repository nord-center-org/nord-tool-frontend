import type {TemaMasmorra} from "./motorMasmorra.ts";
import {criarRuido} from "../../../../utils/games/ruido.ts";
type RGB=readonly [number,number,number];
type Luz={chave:string;recorte:string;ambiente:string;terra:string;chama:RGB;nevoa:RGB;semente:number;forca:number;cor:"neutro"|"frio"|"quente"|"noturno"};
export const LUZ_DUNGEON:Readonly<Record<TemaMasmorra,Luz>>={
 pedra:{chave:"#ffe0b6",recorte:"#b6c5ee",ambiente:"#c0b2dd",terra:"#241d37",chama:[255,176,76],nevoa:[105,86,139],semente:3177,forca:1.95,cor:"neutro"},
 gelo:{chave:"#c5e9ff",recorte:"#7fefff",ambiente:"#b7deff",terra:"#182b4c",chama:[117,231,255],nevoa:[97,180,224],semente:6139,forca:1.90,cor:"frio"},
 lava:{chave:"#ffd0a2",recorte:"#ff9d6a",ambiente:"#dba3c7",terra:"#3c2037",chama:[255,111,42],nevoa:[174,66,61],semente:9121,forca:2.05,cor:"quente"}
};
export const TAM_TOCHA_DUNGEON=80,TAM_SOMBRA_DUNGEON=48,TAM_NEVOA_DUNGEON=[160,104] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const byte=(v:number)=>Math.round(Math.max(0,Math.min(255,v)));
/** Facho pintado com núcleo quente e penumbra difusa, sem consumo de RNG da partida. */
export function pixelsTochaDungeon(tema:TemaMasmorra){
 const c=LUZ_DUNGEON[tema],n=TAM_TOCHA_DUNGEON,p=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const d=Math.hypot(x/(n-1)*2-1,y/(n-1)*2-1),t=clamp(1-d),i=(y*n+x)*4;
   for(let k=0;k<3;k++)p[i+k]=byte(c.chama[k]*(.75+.25*t)+(255-c.chama[k])*Math.pow(t,3)*.25);
   p[i+3]=byte(Math.pow(t,1.65)*138);
 }
 return p;
}
export function pixelsSombraDungeon(){
 const n=TAM_SOMBRA_DUNGEON,p=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)p[(y*n+x)*4+3]=byte(Math.pow(clamp(1-Math.hypot(x/(n-1)*2-1,y/(n-1)*2-1)),1.5)*196);
 return p;
}
/** Névoa rasa só nos cantos, sem tapar personagens, portas ou informações do HUD. */
export function pixelsNevoaDungeon(tema:TemaMasmorra){
 const c=LUZ_DUNGEON[tema],[w,h]=TAM_NEVOA_DUNGEON,r=criarRuido(c.semente,.047,3),p=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/(w-1)*2-1,v=y/(h-1)*2-1,d=clamp((Math.hypot(u,v)-.48)*1.6),i=(y*w+x)*4;
  for(let k=0;k<3;k++)p[i+k]=c.nevoa[k];p[i+3]=byte(d*clamp(.78+r(x,y)*.3)*36);
 }
 return p;
}
export function pulsoTochaDungeon(tempo:number,i:number){return 1+Math.sin(tempo*5.9+i*1.7)*.07+Math.sin(tempo*11.1+i*.81)*.035;}
