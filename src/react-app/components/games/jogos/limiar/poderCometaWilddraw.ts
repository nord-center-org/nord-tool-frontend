/** Núcleo de pedra em compressão, rodeado por faixas de cobre incandescente. */
export const PODER_COMETA=16777216;
export const CORES_COMETA={pedra:"#5b4944",incandescente:"#ff7847",cobre:"#e1aa67",cauda:"#ffdb8f"} as const;
export function cometaDaRajada(cartas:readonly string[],carregado:boolean){return carregado&&cartas.includes("cometa")?PODER_COMETA:0;}
export function poseCometa(t:number,id:number){const f=t*15+id*.57;return {raio:.22+.025*Math.sin(f),aneis:[-.08,.04].map((d,i)=>({d,r:.18+.035*Math.sin(f+i*1.8),giro:f*.1+i*.6})),cauda:Array.from({length:5},(_,i)=>({d:.25+i*.10,l:Math.sin(f-i*.9)*(.04+i*.013),tam:.09-i*.014}))};}
