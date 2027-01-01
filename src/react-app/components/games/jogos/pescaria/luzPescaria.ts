import type {MarPescaria} from "./motorPescaria.ts";
type RGB=readonly [number,number,number];
type Clima={chave:string;recorte:string;ambiente:string;terra:string;raio:RGB;centro:number;inclina:number;forca:number;atenua:number;cor:"neutro"|"frio"};
export const LUZ_PESCARIA:Readonly<Record<MarPescaria,Clima>>={
 tropical:{chave:"#efffe9",recorte:"#9edbff",ambiente:"#d6f8ef",terra:"#153b54",raio:[117,246,226],centro:.225,inclina:.22,forca:.58,atenua:2.7,cor:"neutro"},
 entardecer:{chave:"#ffe0b9",recorte:"#a9c5f3",ambiente:"#eddbd0",terra:"#263655",raio:[255,218,156],centro:.80,inclina:-.24,forca:.52,atenua:3.2,cor:"neutro"},
 abissal:{chave:"#d4e2ff",recorte:"#92b8ff",ambiente:"#c2d4ff",terra:"#111e43",raio:[157,171,255],centro:.80,inclina:-.13,forca:.38,atenua:3.7,cor:"frio"}
};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
/** Feixes normalizados: leve deriva da superfície; visual puro, sem RNG do motor. */
export function feixesPescaria(mar:MarPescaria,tempo:number){
 const c=LUZ_PESCARIA[mar],t=Number.isFinite(tempo)?tempo:0;
 return Array.from({length:6},(_,i)=>{
  const origem=clamp(c.centro+(i-2.5)*.148+Math.sin(t*.32+i*1.7)*.020,-.08,1.08);
  const largura=.021+(i%3)*.009;
  const inclina=c.inclina+(i-2.5)*.014+Math.sin(t*.17+i)*.018;
  const forca=c.forca*(.62+(i%4)*.085)*(1+.08*Math.sin(t*.7+i*.88));
  return {origem,largura,inclina,forca};
 });
}
export function atenuacaoPescaria(mar:MarPescaria,prof:number){return Math.exp(-clamp(prof,0,1)*LUZ_PESCARIA[mar].atenua);}
