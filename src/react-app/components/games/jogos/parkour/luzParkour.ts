import type {CursoParkour} from "../../../../utils/games/parkour.ts";
import {criarRuido} from "../../../../utils/games/ruido.ts";
export const TAM_CEU_PARKOUR=[160,80] as const;
export const TAM_SOMBRA_PARKOUR=[48,20] as const;
type RGB=readonly [number,number,number];
type Clima={alto:RGB;horizonte:RGB;halo:RGB;semente:number;chave:string;recorte:string;ambiente:string;sombra:string;intensidade:number;preenchimento:number;exposicao:number;cor:"neutro"|"quente"|"frio"|"noturno"};
export const CLIMA_PARKOUR:Readonly<Record<CursoParkour,Clima>>={
 templo:{alto:[13,31,48],horizonte:[76,130,122],halo:[228,205,138],semente:1945,chave:"#f9dca4",recorte:"#69d6e5",ambiente:"#bedaca",sombra:"#182c38",intensidade:2.65,preenchimento:1.2,exposicao:1.05,cor:"neutro"},
 canyon:{alto:[50,25,50],horizonte:[186,96,61],halo:[255,213,128],semente:3391,chave:"#ffce88",recorte:"#d29ace",ambiente:"#efb89b",sombra:"#342642",intensidade:2.85,preenchimento:1.05,exposicao:1.0,cor:"quente"},
 fabrica:{alto:[10,19,42],horizonte:[49,99,136],halo:[98,226,222],semente:7919,chave:"#fcbe8c",recorte:"#69e4ff",ambiente:"#8aaacb",sombra:"#151a35",intensidade:2.45,preenchimento:1.4,exposicao:1.1,cor:"frio"},
};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const byte=(x:number)=>Math.round(Math.max(0,Math.min(255,x)));
/** Céu feito de luz atmosférica e nuvens contínuas, sem consumir a semente ou o estado da corrida. */
export function pixelsCeuParkour(curso:CursoParkour){
 const [w,h]=TAM_CEU_PARKOUR,c=CLIMA_PARKOUR[curso],ruido=criarRuido(c.semente,.046,3),px=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/(w-1),v=y/(h-1),no=ruido(x,y*.9);
  const faixa=clamp(Math.pow(v,.64)*.98+no*.055),sx=curso==="templo"?.76:.83;
  const halo=Math.exp(-((u-sx)**2*20+(v-.69)**2*19))*.40;
  const nevoa=Math.exp(-((v-.32)**2)*38)*(.09+.16*clamp(.5+no));
  const nuvem=clamp((no+.05)*.56)*Math.sin(v*Math.PI)*.17;
  const i=(y*w+x)*4;
  for(let k=0;k<3;k++){
   const base=c.horizonte[k]*(1-faixa)+c.alto[k]*faixa;
   px[i+k]=byte(base+(c.halo[k]-base)*halo+nevoa*(c.horizonte[k]-base)+nuvem*48);
  }
  px[i+3]=255;
 }
 return px;
}
/** Sombra de contato elíptica, suave, sem mapa dinâmico em oito faixas. */
export function pixelsSombraParkour(){
 const [w,h]=TAM_SOMBRA_PARKOUR,px=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const r=Math.hypot(2*x/(w-1)-1,2*y/(h-1)-1),i=(y*w+x)*4;
  px[i]=px[i+1]=px[i+2]=0;px[i+3]=byte(Math.pow(clamp(1-r),1.4)*232);
 }
 return px;
}
export function sombraParkour(altura:number){
 const ar=clamp(Math.max(0,Number.isFinite(altura)?altura:0)*5);
 return {largura:1+.58*ar,opacidade:.68-.43*ar};
}
/** desenharCorpo recebe altura em pixels, não fator de escala. */
export function alturaCorpoParkour(faixa:number,larga:number){return Math.max(1,Math.min(faixa*.29,larga*.115,96));}
