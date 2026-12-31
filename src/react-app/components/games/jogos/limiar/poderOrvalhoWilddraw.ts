/** Fonte de Orvalho: o vaso de vidro abre uma pequena fonte quando a carta restaura vida. */
export const CORES_ORVALHO={vidro:"#8fc7dd",agua:"#55b1d6",luz:"#c6f6f3",bronze:"#cba96c"} as const;
export function poseOrvalho(passo:number,sinal?:number){const u=sinal===undefined?1:Math.min(1,Math.max(0,(passo-sinal)/65)),op=1-u;return {op,base:.35+.25*u,gotas:op>0?Array.from({length:8},(_,i)=>{const f=(u+i/16)%1;return {a:i*Math.PI/4+u*.5,r:.2+.42*f,z:.15+1.15*Math.sin(f*Math.PI),tam:.105*op};}):[]};}
