/** Apenas recompensa que não cairia sem Colheita Cheia recebe uma pequena coroa de espigas. */
export const CORES_COLHEITA={trigo:"#d8b46c",folha:"#78a65d",luz:"#fff0b7"} as const;
export function poseColheita(t:number,id:number){const f=t*2.4+id*.37;return {aro:.31+.025*Math.sin(f),espigas:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+f*.4,r:.27,z:.45+.07*Math.sin(f+i),tam:.075+.012*Math.sin(f+i)}))};}
