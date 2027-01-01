import type { MapaFps } from "../../../../utils/games/fps.ts";
import { criarRuido } from "../../../../utils/games/ruido.ts";
type RGB=readonly [number,number,number];
type Luz={clima:string;seed:number;alto:RGB;horizonte:RGB;chao:RGB;halo:RGB;lucidez:number;ambiente:string;terra:string;principal:string;recorte:string;neblina:string;ambienteForca:number;solForca:number;recorteForca:number;exposicao:number;nevoaInicio:number;nevoaFim:number;angulo:number};
export const LUZ_FPS={
 templo:{clima:"Crepúsculo do templo",seed:713,alto:[32,52,86],horizonte:[135,166,188],chao:[57,73,85],halo:[233,187,116],lucidez:.5,ambiente:"#c8e1ff",terra:"#725f49",principal:"#ffd5a0",recorte:"#8ec9ff",neblina:"#8c9eaa",ambienteForca:1.15,solForca:2.8,recorteForca:.82,exposicao:1.02,nevoaInicio:38,nevoaFim:105,angulo:.22},
 fabrica:{clima:"Turno industrial",seed:927,alto:[13,22,42],horizonte:[58,73,99],chao:[29,35,49],halo:[193,116,77],lucidez:.38,ambiente:"#96b7dc",terra:"#494455",principal:"#fbb76a",recorte:"#7cd9f7",neblina:"#526279",ambienteForca:1.2,solForca:2.2,recorteForca:1.24,exposicao:1.13,nevoaInicio:36,nevoaFim:100,angulo:.65},
 gelo:{clima:"Horizonte de geada",seed:403,alto:[53,91,145],horizonte:[177,210,230],chao:[100,130,168],halo:[212,239,247],lucidez:.45,ambiente:"#c6e8ff",terra:"#68809b",principal:"#e4f5ff",recorte:"#a0b6ff",neblina:"#b4d5e9",ambienteForca:1.36,solForca:2.42,recorteForca:.84,exposicao:.98,nevoaInicio:42,nevoaFim:112,angulo:.40}
} as const satisfies Record<MapaFps,Luz>;
export const CEU_FPS_W=256,CEU_FPS_H=128;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const x=clamp(n);return x*x*(3-2*x);};
/** Equiretangular original, contínuo na emenda, com nuvem estilizada e luz de horizonte. */
export function pixelsCeuFps(mapa:MapaFps):Uint8Array{
  const p=LUZ_FPS[mapa],n=criarRuido(p.seed,.14,3),det=criarRuido(p.seed+81,.34,2);
  const out=new Uint8Array(CEU_FPS_W*CEU_FPS_H*4);
  for(let y=0;y<CEU_FPS_H;y++)for(let x=0;x<CEU_FPS_W;x++){
    const v=y/(CEU_FPS_H-1),a=x/(CEU_FPS_W-1)*Math.PI*2;
    const hor=smooth((1-Math.abs(v-.5)*2));const alto=v>.5?p.alto:p.chao;
    const rx=Math.cos(a)*17,ry=Math.sin(a)*17;
    const bruma=clamp((n(rx,ry+v*24)*.8+det(rx,ry+v*32)*.24-.13)*1.8)*Math.sin(v*Math.PI);
    const halo=Math.exp(-((Math.cos(a-p.angulo*Math.PI*2)-1)**2*3+(v-.60)**2*70))*p.lucidez;
    const i=(y*CEU_FPS_W+x)*4;
    for(let c=0;c<3;c++)out[i+c]=Math.round(Math.max(0,Math.min(255,alto[c]*(1-hor)+p.horizonte[c]*hor+bruma*19+(p.halo[c]-p.horizonte[c])*halo)));
    out[i+3]=255;
  }
  return out;
}
/** Clarão visual ligado ao coice vigente, zero sem evento; luz só na câmera local. */
export function brilhoDisparoFps(coice:number){return Number.isFinite(coice)?Math.max(0,Math.min(1,coice-.6))*28:0;}
