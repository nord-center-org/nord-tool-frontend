/** Acordo na Penumbra: selo de pacto no arqueiro, com círculo de
 * lacre e três marcas vermelhas no momento da oferta real do Guia. */
export const PODER_ACORDO=8192;
export const CORES_ACORDO={lacre:"#93586d",sombra:"#51384f",guia:"#eea0a9"} as const;
export function poseAcordo(t:number,guia:boolean,tiro:number){
 const r=guia?1.02:.52,op=.7+.3*Math.sin(t*4);
 return {raio:r,op,marcas:Array.from({length:guia?6:3},(_,i)=>({a:i*Math.PI*2/(guia?6:3)-t*.45,r,altura:guia?.35+.12*Math.sin(t*5+i):.12,tam:.10+.055*tiro+(guia?.06:0)}))};
}
