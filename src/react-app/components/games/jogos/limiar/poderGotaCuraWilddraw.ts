/** Gota de Cura: uma gota de água cristalina desce e abre ondulações quando há cura real. */
export const CORES_GOTA_CURA={gota:"#8fe1e2",centro:"#c9f6f6",aro:"#5cb6ac"} as const;
export function poseGotaCura(passo:number,sinal?:number){const u=sinal===undefined?1:Math.min(1,Math.max(0,(passo-sinal)/48)),op=1-u;return {op,z:1.35-.91*u,tam:.18*op,aros:op>0?[.35,.59].map((r,i)=>({r:r*(.2+.9*u),z:.08+.04*i})):[]};}
