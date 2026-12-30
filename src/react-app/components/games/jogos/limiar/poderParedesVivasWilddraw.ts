/** Paredes Vivas: rebote verdadeiro na borda deixa rachadura de pedra e pequenas lascas. */
export const EFEITO_PAREDES_VIVAS=64;
export const CORES_PAREDES={pedra:"#9b9787",luz:"#e3d5b9",sombra:"#6a6d63"} as const;
export function poseParedes(t:number,r:number){const u=Math.min(1,Math.max(0,t/.37)),op=1-u;return {op,raio:r*(.31+.9*u),lascas:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+.4,r:r*(.15+1.3*u),z:.16+.38*Math.sin(u*Math.PI),tam:.085*op}))};}
