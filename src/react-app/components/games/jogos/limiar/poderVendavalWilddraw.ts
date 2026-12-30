/** Marcha de Vendaval: faixas de vento curvadas no sopro periódico real. */
export const VISUAL_VENDAVAL=536870912;
export const CORES_VENDAVAL={vento:"#c2e6e2",folha:"#75b99a",borda:"#effff8"} as const;
export function poseVendaval(t:number,r:number){const u=Math.min(1,Math.max(0,t/.5)),op=1-u,base=r*(.35+.65*(1-(1-u)**2));return {op,arcos:Array.from({length:4},(_,i)=>({a:i*Math.PI/2+u*1.65,raio:base*(.82+i*.055),tam:.08*op})),folhas:Array.from({length:8},(_,i)=>({a:i*Math.PI/4+u*2.4,r:base*(.65+(i%3)*.12),z:.22+.48*Math.sin(Math.PI*u+i*.4),tam:.095*op}))};}
