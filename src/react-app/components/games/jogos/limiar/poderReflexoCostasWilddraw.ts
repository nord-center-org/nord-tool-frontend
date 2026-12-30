/** Reflexo de Costas: seta reversa com a ponta de obsidiana e brilho de prata. */
export const PODER_REFLEXO_COSTAS=1073741824;
export const CORES_COSTAS={obsidiana:"#71687d",prata:"#cdc9e2",rastro:"#b8b1d0"} as const;
export function costasDaRajada(cartas:readonly string[],o:number){return cartas.includes("tras")&&Math.abs(o-Math.PI)<.001?PODER_REFLEXO_COSTAS:0;}
export function poseReflexoCostas(t:number,id:number){const f=Math.sin(t*17+id*.33);return {comp:.24,larg:.075+.012*f,aletas:[-1,1].map(l=>({l:l*.075,giro:l*.21})),rastro:[.19,.31,.44].map((d,i)=>({d,tam:.05-i*.011}))};}
