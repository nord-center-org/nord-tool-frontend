/** Vaso Vital: relicário rubro de cerâmica se abre quando a coleta cura além do coração comum. */
export const CORES_VASO={barro:"#a9434f",borda:"#d4aa6b",essencia:"#ffc9b2"} as const;
export function poseVaso(passo:number,sinal?:number){const u=sinal===undefined?1:Math.min(1,Math.max(0,(passo-sinal)/52)),op=1-u;return {op,z:.52+u*.63,corpo:.19*op,tampa:.12*op,separacao:.12+.31*Math.sin(u*Math.PI),essencia:op>0?Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+u*.5,r:.22+.46*u,z:.35+u*.8,tam:.10*op})):[]};}
