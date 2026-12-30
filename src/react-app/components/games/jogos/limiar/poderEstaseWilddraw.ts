/** Ampulhetas de vidro indicam exatamente o tempo de estase concedido pelo elixir. */
export const CORES_ESTASE={vidro:"#a4e5f2",areia:"#e7c881",aro:"#6bb7ca"} as const;
export function poseEstase(t:number,passo:number,ate?:number){const rest=Math.max(0,(ate??0)-passo),op=Math.min(1,rest/18),areia=Math.min(1,rest/120);return {op,areia,ampulhetas:op>0?[0,1,2].map(i=>({a:i*Math.PI*2/3+t*.8,r:.68,z:.65+.09*Math.sin(t*3+i),tam:.11*op})):[]};}
