import {posicaoOrbitaWilddraw,RAIO_ORBITA_WILDDRAW} from "./posicaoOrbitaWilddraw.ts";
/** Trama das Luas: fios entre órbitas reais e cauda luminosa na órbita
 * singular. Usa o mesmo ângulo, raio e passo do motor. */
export const PODER_TRAMA=16;
export const VISUAL_TRAMA=128;
export const CORES_TRAMA={fio:"#8c9dff",nucleo:"#dceaff",pulso:"#aebcff"} as const;
export function poseTrama(passo:number,n:number,t:number){
 const pontos=Array.from({length:n},(_,i)=>posicaoOrbitaWilddraw(passo,i,n));
 const pares= n===1?Array.from({length:6},(_,i)=>{const a=pontos[0].a-i*.15,b=a-.15;return [{x:Math.cos(a)*RAIO_ORBITA_WILDDRAW,y:Math.sin(a)*RAIO_ORBITA_WILDDRAW},{x:Math.cos(b)*RAIO_ORBITA_WILDDRAW,y:Math.sin(b)*RAIO_ORBITA_WILDDRAW}] as const;}):pontos.slice(0,n===2?1:n).map((p,i)=>[p,pontos[(i+1)%n]] as const);
 return {pontos,fios:pares.map(([a,b],i)=>({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,len:Math.hypot(b.x-a.x,b.y-a.y),a:Math.atan2(b.y-a.y,b.x-a.x),g:.028+.015*(.5+.5*Math.sin(t*9-i*.7))})),pulso:.12+.04*Math.sin(t*7)};
}

