/** Elixir Polar: obelisco descendente abre uma coroa de seis cristais. */
export const EFEITO_ELIXIR_POLAR=65536;
export const CORES_ELIXIR_POLAR={gelo:"#75c7e5",luz:"#d7f1ff",nucleo:"#3878a8"} as const;
export function poseElixirPolar(t:number,r:number){const u=Math.min(1,Math.max(0,t/.55)),op=1-u;return {op,z:.22+1.65*Math.max(0,1-u*3.6),tam:.27*op,cristais:Array.from({length:6},(_,i)=>({a:i*Math.PI/3,r:r*(.12+.78*u),z:.18+.65*Math.sin(u*Math.PI),tam:.24*op}))};}
