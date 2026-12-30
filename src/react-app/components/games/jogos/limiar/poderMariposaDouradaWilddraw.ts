/** Mariposa Dourada: asas triangulares de âmbar com nervuras, descarga em estrela. */
export const MARIPOSA_DOURADA=2,EFEITO_MARIPOSA_DOURADA=512;
export const CORES_DOURADA={asa:"#c2a04b",nervo:"#f2cb72",corpo:"#5d5136",luz:"#fff0ad"} as const;
export function poseMariposaDourada(t:number,passo:number,sinal:number|undefined,i:number){const f=typeof sinal!=="number"?0:Math.max(0,1-(passo-sinal)/19),a=-t*.68+i*2.399,b=Math.sin(t*23+i);return {a,r:1.09+.12*f,z:.85+.09*Math.sin(t*5+i),asas:[-1,1].map(l=>({l,abertura:.16+.07*b,z:.14*b,giro:l*(.44+.16*b)})),f};}
export function impactoDourada(t:number,r:number){const u=Math.min(1,Math.max(0,t/.34));return {op:1-u,raios:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+u*.4,r:r*(.18+.84*u),tam:.10*(1-u)}))};}
