import type {MapaDefesa} from "./motorDefesa.ts";
import {criarRuido} from "../../../../utils/games/ruido.ts";
type RGB=readonly [number,number,number];
type Clima={chave:string;recorte:string;ambiente:string;terra:string;halo:RGB;nevoa:RGB;semente:number;forca:number;cor:"neutro"|"frio"|"quente"|"noturno"};
export const LUZ_DEFESA:Readonly<Record<MapaDefesa,Clima>>={
 campo:{chave:"#fff0c5",recorte:"#a6e7cd",ambiente:"#d8f3e0",terra:"#233e38",halo:[255,213,114],nevoa:[122,168,143],semente:4519,forca:2.25,cor:"neutro"},
 vulcao:{chave:"#ffdbad",recorte:"#c4b9ed",ambiente:"#e6c6d0",terra:"#432331",halo:[255,117,51],nevoa:[183,83,68],semente:9137,forca:2.12,cor:"neutro"},
 gelo:{chave:"#d8edff",recorte:"#83e9ff",ambiente:"#c4ddf9",terra:"#2e4361",halo:[144,216,255],nevoa:[145,207,238],semente:7157,forca:2.2,cor:"frio"}
};
export const TAM_HALO_DEFESA=64,TAM_SOMBRA_DEFESA=48,TAM_NEVOA_DEFESA=[128,80] as const;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export function pixelsHaloDefesa(mapa:MapaDefesa){
 const n=TAM_HALO_DEFESA,p=new Uint8Array(n*n*4),c=LUZ_DEFESA[mapa].halo;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=clamp(1-Math.hypot(x/(n-1)*2-1,y/(n-1)*2-1)),i=(y*n+x)*4;
  for(let k=0;k<3;k++)p[i+k]=c[k];p[i+3]=Math.round(r*r*126);
 }return p;
}
export function pixelsSombraDefesa(){
 const n=TAM_SOMBRA_DEFESA,p=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)p[(y*n+x)*4+3]=Math.round(Math.pow(clamp(1-Math.hypot(x/(n-1)*2-1,y/(n-1)*2-1)),1.4)*185);
 return p;
}
/** A atmosfera é suave e periférica; estrada, fundações e entidades permanecem legíveis. */
export function pixelsNevoaDefesa(mapa:MapaDefesa){
 const c=LUZ_DEFESA[mapa],[w,h]=TAM_NEVOA_DEFESA,p=new Uint8Array(w*h*4),r=criarRuido(c.semente,.045,3);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,d=clamp((Math.max(Math.abs(x/(w-1)*2-1),Math.abs(y/(h-1)*2-1))-.58)*2.4);
  for(let k=0;k<3;k++)p[i+k]=c.nevoa[k];p[i+3]=Math.round(d*clamp(.74+r(x,y)*.26)*33);
 }return p;
}
export function pulsoLuzDefesa(tempo:number,i:number){return 1+.07*Math.sin(tempo*2.5+i*.81)+.025*Math.sin(tempo*6.2+i*1.3);}
