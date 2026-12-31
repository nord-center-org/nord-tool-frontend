/** Elixir Dourado: prisma metálico cai e seis descargas se abrem na coleta real. */
export const EFEITO_ELIXIR_DOURADO=16384;
export const CORES_ELIXIR_DOURADO={metal:"#b99b4e",raio:"#f5d266",luz:"#fff4bd"} as const;
export function poseElixirDourado(t:number,r:number){const u=Math.min(1,Math.max(0,t/.45)),op=1-u;return {op,z:.24+1.9*Math.max(0,1-u*3.5),tam:.30*op,raios:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+u*.3,r:r*(.19+.81*u),tam:.11*op,len:.27*op}))};}
