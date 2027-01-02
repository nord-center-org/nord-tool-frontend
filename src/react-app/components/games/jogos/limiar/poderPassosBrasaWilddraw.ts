/** Passos de Brasa: pequenas chamas permanecem na posição onde o motor disparou a trilha. */
export const EFEITO_PASSOS_BRASA=128;
export const CORES_PASSOS={carvão:"#644634",brasa:"#ec7138",luz:"#ffbd69"} as const;
export function posePassosBrasa(t:number,r:number){const u=Math.min(1,Math.max(0,t/.48)),op=1-u;return {op,base:r*(.28+.18*u),chamas:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+.28,r:r*(.16+.20*u),z:.08+.45*Math.sin(u*Math.PI+i*.3)**2,tam:.12*op}))};}
