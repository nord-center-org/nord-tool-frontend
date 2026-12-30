/** Cristais de gelo básicos só aparecem quando o alvo congela de verdade. */
export const CORES_SELO_GELO={gelo:"#8cd5f2",ponta:"#e0faff",base:"#4185b2"} as const;
export function poseSeloGelo(t:number,id:number,rest:number){const op=Math.min(1,Math.max(0,rest)/12);return {op,raio:.36,cristais:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+id*.09,r:.29+.035*Math.sin(t*2+i),z:.20,altura:(.21+.08*(i%3))*op,tam:.085*op}))};}
