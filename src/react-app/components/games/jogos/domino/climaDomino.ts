import type { NivelQualidade } from "../../render/qualidadeNordRender.ts";
import type { PresetCor } from "../../render/posNordRender.ts";
type Dupla=readonly[string,string];
export type TemaDomino="feltro"|"madeira";
interface ClimaDomino {
  nome:string;sala:Dupla;superficie:Dupla;madeira:Dupla;chave:string;recorte:string;hemisferio:string;solo:string;
  intensidade:number;preencher:number;ambiente:number;exposicao:number;foco:readonly[number,number];cor:PresetCor;sombra:string;metal:string;fibra:boolean;
}
export const CLIMAS_DOMINO:Readonly<Record<TemaDomino,ClimaDomino>>={
  feltro:{nome:"Feltro verde",sala:["#101b19","#354536"],superficie:["#123b32","#40694c"],madeira:["#3b261d","#8c5d39"],chave:"#ffe4bb",recorte:"#bbd9c7",hemisferio:"#eaf4dc",solo:"#32291e",intensidade:2.25,preencher:.72,ambiente:1.28,exposicao:1.04,foco:[.38,.64],cor:"quente",sombra:"#101e19",metal:"#c5a46c",fibra:false},
  madeira:{nome:"Madeira",sala:["#1c1619","#504133"],superficie:["#542f20","#ae794b"],madeira:["#2f211b","#71482f"],chave:"#fff0c9",recorte:"#c4d5ed",hemisferio:"#f6e4ca",solo:"#453127",intensidade:2.02,preencher:.88,ambiente:1.25,exposicao:1.01,foco:[.67,.60],cor:"quente",sombra:"#291b18",metal:"#d6b075",fibra:true},
};
export function climaDomino(tema:unknown):ClimaDomino{return tema==="madeira"?CLIMAS_DOMINO.madeira:CLIMAS_DOMINO.feltro;}
export function perfilLuzDomino(nivel:NivelQualidade){
  return {baixa:{pixels:520_000,dpr:1,sombra:0},media:{pixels:850_000,dpr:1.25,sombra:512},alta:{pixels:1_130_000,dpr:1.5,sombra:1024},ultra:{pixels:1_800_000,dpr:2,sombra:1024}}[nivel];
}
