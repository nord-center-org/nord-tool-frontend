/** Eco do Disparo distingue as duas réplicas da flecha central. */
export const PODER_ECO=2;
export const COR_ECO="#bd91ee";
export function ecoDaRajada(rajada:number,angulo:number){return rajada>0&&Math.abs(Math.abs(angulo)-.078)<.000001?PODER_ECO:0;}
export function poseEco(t:number,id:number){const f=t*17+id*.49;return {rastro:[.16,.32].map((dist,i)=>({dist,raio:.09-i*.025+Math.sin(f-i)*.015})),pulso:.48+.28*Math.sin(f)};}
