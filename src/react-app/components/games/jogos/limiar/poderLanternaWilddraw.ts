/** Lanterna de Lâminas: a lâmina autônoma surge na posição realmente
 * atingida; gira, risca um arco de luz e recolhe o punho na lanterna. */
export const VISUAL_LANTERNA=64;
export const CORES_LANTERNA={aco:"#b8d3da",punho:"#d89a4c",luz:"#94eff6"} as const;
export const DURACAO_LANTERNA=.55;
export function poseLanterna(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/DURACAO_LANTERNA)),op=1-f,a=.45+f*Math.PI*2.2;
 return {a,op,dist:r*(.18+.4*Math.sin(Math.PI*f)),z:.48+.32*Math.sin(Math.PI*f),arcos:Array.from({length:5},(_,i)=>({a:a-i*.29,r:r*(.46+.47*f),tam:.10*op*(1-i*.12)}))};
}
