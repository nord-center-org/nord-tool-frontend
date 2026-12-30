/** Espiral Curta: o tiro reforçado a menos de quatro unidades leva uma
 * hélice compacta de cobre, orientada no vetor real de disparo. */
export const PODER_ESPIRAL_CURTA=2097152;
export const CORES_ESPIRAL={cobre:"#bc744d",luz:"#ffc58c",anel:"#e0a472"} as const;
export function espiralDaDistancia(cartas:readonly string[],dist:number){return cartas.includes("colado")&&dist<4?PODER_ESPIRAL_CURTA:0;}
export function poseEspiral(t:number,id:number){const a=t*19+id*.53;return {helice:Array.from({length:5},(_,i)=>({d:.08+.09*i,l:Math.cos(a-i*.75)*.11,z:.67+Math.sin(a-i*.75)*.10,tam:.055-i*.005})),pulso:.13+.025*Math.sin(a)};}
