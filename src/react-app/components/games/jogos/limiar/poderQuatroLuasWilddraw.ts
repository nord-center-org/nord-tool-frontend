import {posicaoOrbitaWilddraw} from "./posicaoOrbitaWilddraw.ts";
/** Quatro Luas: quatro versões pratas da lua, com diferentes fases
 * facetadas e pequenas estrelas nos pulsos orbitais. */
export const CORES_QUATRO_LUAS={prata:"#c2cfdf",sombra:"#425473",estrela:"#e7f1ff"} as const;
export function poseQuatroLuas(passo:number,i:number,n:number,t:number){
 const centro=posicaoOrbitaWilddraw(passo,i,n),fase=(i%4)*Math.PI/2+t*.8;
 return {...centro,fase,contorno:.18+.015*Math.sin(t*4+i),marca:{x:Math.cos(fase)*.065,y:Math.sin(fase)*.065}};
}
export function impactoQuatroLuas(t:number,r:number){const f=Math.max(0,Math.min(1,t/.34));return {op:1-f,estrelinhas:[0,1,2,3].map(i=>({a:i*Math.PI/2+t*1.2,r:r*(.18+.74*f),tam:.08*(1-f)}))};}

