import {posicaoOrbitaWilddraw} from "./posicaoOrbitaWilddraw.ts";
/** Órbita Prismática: duas gemas douradas em armação tripla que giram
 * exatamente na órbita física; os pulsos têm pequenos espectros de luz. */
export const CORES_ORBPRISMA={cristal:"#e8c985",metal:"#9a7544",luz:"#fff2bf"} as const;
export function poseOrbPrisma(passo:number,i:number,n:number,t:number){
 const centro=posicaoOrbitaWilddraw(passo,i,n);
 return {...centro,giro:t*3+i*.63,aro:.20+.025*Math.sin(t*6+i)};
}
export function impactoOrbPrisma(t:number,r:number){const f=Math.max(0,Math.min(1,t/.34));return {op:1-f,raio:r*(.25+.75*f),partes:Array.from({length:3},(_,i)=>({a:i*Math.PI*2/3+t*3,r:r*(.18+.8*f),tam:.09*(1-f)}))};}

