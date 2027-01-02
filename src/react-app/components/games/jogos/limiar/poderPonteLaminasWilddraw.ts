/** Ponte de Lâminas: dois sabres cruzam o alvo nos ataques periódicos. */
export const EFEITO_PONTE_LAMINAS=32;
export const CORES_PONTE={aço:"#b6dae0",cobre:"#a86d49",fio:"#e9ffff"} as const;
export function posePonte(t:number,r:number){const u=Math.min(1,Math.max(0,t/.4)),op=1-u;return {op,laminas:[-1,1].map(l=>({a:l*(.94-u*1.1),d:r*(.62-.45*u),z:.35+.2*Math.sin(u*Math.PI),tam:.48*op})),rastros:Array.from({length:6},(_,i)=>({a:i*Math.PI*2/6+t*2,r:r*(.22+.85*u),tam:.07*op}))};}
