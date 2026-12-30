/** Bigorna Leve: ponta forjada e anel de rebites no projétil real, com
 * uma chuva curta de faíscas no impacto. Potência continua calculada pelo motor. */
export const PODER_BIGORNA=8;
export const CORES_BIGORNA={metal:"#647888",aresta:"#d7e2e0",rebite:"#c5a46b",centelha:"#ffb75c"} as const;
export function poseBigorna(t:number,id:number){
 const a=t*9+id*.67;return {brilho:.10+.035*Math.sin(a),rebites:Array.from({length:2},(_,i)=>({d:.09+i*.12,z:.68+.025*Math.sin(a+i)}))};
}
export function impactoBigorna(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/.34));return Array.from({length:7},(_,i)=>({a:i*Math.PI*2/7+.13,dist:r*(.18+.85*f),z:.12+.44*Math.sin(Math.PI*f),tam:.085*(1-f)}));
}
