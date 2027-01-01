import { BATATA_TPS } from "../../../../utils/games/batataQuente.ts";
import { criarRuido } from "../../../../utils/games/ruido.ts";
export const TAM_LUZ_BATATA=96;
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
/** Luz e vinheta de piso da Arena Neon; não consome o RNG da partida. */
export function pixelsLuzBatata(){
 const n=TAM_LUZ_BATATA,ruido=criarRuido(1945,.075,3),px=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/(n-1)*2-1,v=y/(n-1)*2-1,r=Math.hypot(u,v),f=clamp(r*.76+ruido(x,y)*.045),i=(y*n+x)*4;
  px.set([Math.round(24-14*f),Math.round(107-76*f),Math.round(134-88*f),Math.round(26+f*90),],i);
 }
 return px;
}
/** Pavio conduz os efeitos. O tremor é somente da batata: câmera/HUD seguem a projeção exata. */
export function luzDoPavio(pavio:number,tempo:number,reduzir:boolean){
 const segundos=Math.max(0,Number.isFinite(pavio)?pavio/BATATA_TPS:0),urgencia=clamp(1-segundos/5);
 const fase=Number.isFinite(tempo)&&!reduzir?tempo:0;
 const tremor=reduzir?0:urgencia*.065*Math.sin(fase*(8+urgencia*12));
 return {urgencia,tremor,brilho:.35+urgencia*.40,spark:segundos>0,cor:segundos<3?"#ff8752":segundos<5?"#ffd066":"#ffedb5"};
}
/** Faísca individual. O movimento visual não consome aleatoriedade nem muda a duração do pavio. */
export function faíscaPavio(i:number,tempo:number,urgencia:number){
 const a=i*2.39996, fase=((tempo*(1.0+urgencia*1.8)+i*.167)%1+1)%1;
 return {x:Math.cos(a)*fase*.42,y:Math.sin(fase*Math.PI)*(.18+urgencia*.24),z:Math.sin(a)*fase*.42,tamanho:.022+.037*(1-fase)};
}
