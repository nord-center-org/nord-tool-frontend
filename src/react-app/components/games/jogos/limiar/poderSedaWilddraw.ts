/** Refúgio de Seda fecha uma trama protetora durante a invulnerabilidade real após sofrer dano. */
export const CORES_SEDA={fio:"#ccc3ea",trama:"#a095cb",luz:"#faf5ff"} as const;
export function poseSeda(t:number,passo:number,ate?:number){const restante=Math.max(0,(ate??0)-passo),op=Math.min(1,restante/16);return {op,faixas:op>0?Array.from({length:8},(_,i)=>({a:i*Math.PI/4+t*.38,r:.43+.09*Math.sin(t*4+i),z:.36+i%2*.33,tam:.09*op})):[],aro:.59+.025*Math.sin(t*6)};}
