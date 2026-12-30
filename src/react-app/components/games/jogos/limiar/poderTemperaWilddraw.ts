/** Têmpera Estelar: fio de metal quente, com cinco estrelas de forja
 * expulsas pelo impacto aprimorado em lâminas periódicas. */
export const CORES_TEMPERA={metal:"#6f7980",fio:"#ffbc69",estrela:"#ffe9a3"} as const;
export function poseTempera(t:number,r:number){const f=Math.max(0,Math.min(1,t/.34)),a=.45+f*Math.PI*2.2,op=1-f;return {a,op,z:.48+.32*Math.sin(Math.PI*f),dist:r*(.18+.4*Math.sin(Math.PI*f)),estrelas:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+t*3,r:r*(.20+.82*f),z:.08+.38*Math.sin(Math.PI*f),tam:.12*op}))};}
