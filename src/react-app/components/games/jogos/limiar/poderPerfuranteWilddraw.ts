/** Quartzo Perfurante: lança lapidada e anel de lascas no contato real. */
export const PODER_PERFURANTE=33554432;
export const CORES_PERFURANTE={ponta:"#b9f7e5",base:"#31897e",corte:"#d5fff9",aro:"#5dbfa6"} as const;
export function perfuranteDaRajada(cartas:readonly string[]){return cartas.includes("rompe")?PODER_PERFURANTE:0;}
export function posePerfurante(t:number,id:number){const f=t*18+id*.4;return {nucleo:.07+.012*Math.sin(f),facetas:[-1,1].map(l=>({l:l*.065,z:.68+l*.025,giro:l*.13+Math.sin(f)*.03})),rastro:[.26,.4,.53].map((d,i)=>({d,tam:.052-i*.011}))};}
export function impactoPerfurante(t:number,r:number){const u=Math.min(1,Math.max(0,t/.42));return {raio:r*(.58+1.25*u),lascas:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+.17,r:r*(.4+1.9*u),tam:.082*(1-u),z:.35+.24*Math.sin(u*Math.PI)}))};}
