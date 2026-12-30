/** Luz Estilhaçada: núcleo estreito e leve deixa fragmentos da própria
 * luz; acompanha cada disparo rápido, sem criar projéteis adicionais. */
export const PODER_LUZ_ESTILHACADA=4194304;
export const CORES_LUZ_ESTILHACADA={prisma:"#c6eef0",luz:"#f3fff7",sombra:"#72b7bd"} as const;
export function poseLuzEstilhacada(t:number,id:number){const f=t*22+id*.67;return {núcleo:.09+.015*Math.sin(f),fragmentos:Array.from({length:4},(_,i)=>({d:.13+i*.12,l:Math.sin(f-i*.85)*(.02+i*.02),tam:.07-i*.013,giro:Math.sin(f+i)*.45}))};}
