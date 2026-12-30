/** Ramo Fraturado: farpas de madeira partidas saem apenas do contato que as gera. */
export const PODER_RAMO=67108864;
export const CORES_RAMO={madeira:"#986143",casca:"#59463b",seiva:"#bde089",luz:"#e8ffd0"} as const;
export function ramoDoContato(cartas:readonly string[]){return cartas.includes("ramo")?PODER_RAMO:0;}
export function poseRamo(t:number,id:number){const f=t*16+id*.38;return {giro:Math.sin(f)*.22,farpa:.19+.018*Math.sin(f),lascas:[-1,1].map(l=>({d:.10,l:l*(.065+.02*Math.sin(f+l)),giro:l*.35})),seiva:[.23,.36,.48].map((d,i)=>({d,tam:.053-i*.012,l:Math.sin(f-i)*(.03+i*.008)}))};}
