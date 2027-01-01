import type {ArenaFight} from "../../../../utils/games/arenaFighter.ts";
import {criarRuido} from "../../../../utils/games/ruido.ts";
type RGB=readonly [number,number,number];
type Clima={alto:RGB;horizonte:RGB;halo:RGB;longe:RGB;perto:RGB;semente:number;chave:number;recorte:number;ceu:number;terra:number;principal:number;contraluz:number;nevoa:number};
export const CLIMAS_FIGHT:Readonly<Record<ArenaFight,Clima>>={
 vulcao:{alto:[26,12,27],horizonte:[124,46,38],halo:[255,142,57],longe:[67,35,52],perto:[37,23,33],semente:5831,chave:0xffd9bd,recorte:0xff975b,ceu:0xffbf99,terra:0x4b273c,principal:2.6,contraluz:2.7,nevoa:.030},
 glaciar:{alto:[12,29,57],horizonte:[64,125,150],halo:[192,243,255],longe:[58,100,132],perto:[31,63,87],semente:9517,chave:0xd7efff,recorte:0x8ce8ff,ceu:0xcdefff,terra:0x344a75,principal:2.5,contraluz:2.8,nevoa:.029},
 industria:{alto:[15,20,46],horizonte:[73,64,93],halo:[255,195,100],longe:[53,55,81],perto:[28,34,51],semente:7219,chave:0xffe6bf,recorte:0x83c7ff,ceu:0xbfdcff,terra:0x40405b,principal:2.6,contraluz:2.6,nevoa:.031}
};
export const TAM_CLIMA_FIGHT=[192,112] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const byte=(v:number)=>Math.round(Math.max(0,Math.min(255,v)));
/** Três planos de paisagem originais e determinísticos, um céu e duas silhuetas. Sem RNG da partida. */
export function pixelsClimaFight(arena:ArenaFight,camada:0|1|2){
 const c=CLIMAS_FIGHT[arena],[w,h]=TAM_CLIMA_FIGHT,ruido=criarRuido(c.semente+camada*137,.035+camada*.017,3),p=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/(w-1),v=y/(h-1),i=(y*w+x)*4,n=ruido(x,y);
  if(camada===0){
   const t=clamp(Math.pow(v,.85)+n*.07),l=Math.exp(-((u-.70)**2*18+(v-.47)**2*13))*.29;
   for(let k=0;k<3;k++){const b=c.horizonte[k]*(1-t)+c.alto[k]*t;p[i+k]=byte(b+(c.halo[k]-b)*l+Math.max(0,n)*10);}
   p[i+3]=255;continue;
  }
  const f=camada===1?.58:.40;
  let borda=f+ruido(x*.48,13)*(.11+camada*.04);
  if(arena==="industria"){const bloco=Math.floor(u*(camada===1?19:13)),altura=((Math.imul(bloco+71,c.semente+camada)%17+17)%17)/17; borda=f+altura*.23+(bloco%4===0?.07:0);}
  else if(arena==="glaciar"){borda+=Math.pow(1-Math.abs(((u*(camada===1?8:5))%1)*2-1),2)*.19;}
  else {borda+=Math.sin(u*(camada===1?28:19))*.055+Math.sin(u*10+camada)*.04;}
  if(v>borda+.01)continue;
  const cor=camada===1?c.longe:c.perto;
  for(let k=0;k<3;k++)p[i+k]=byte(cor[k]+n*10+Math.max(0,v-borda+.045)*c.halo[k]*1.5);
  p[i+3]=byte(clamp((borda-v)*h)*255);
 }
 return p;
}
export function deslocamentoFight(posicoes:readonly number[],camada:1|2){
 const validas=posicoes.filter(Number.isFinite),media=validas.length?validas.reduce((s,x)=>s+Math.max(-1,Math.min(1,x)),0)/validas.length:0;
 return -media*(camada===1?.34:.69);
}
