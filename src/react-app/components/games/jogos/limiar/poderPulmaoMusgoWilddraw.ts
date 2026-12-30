/** Pulmão de Musgo: respiração verde e partículas germinadas durante recuperação real. */
export const CORES_PULMAO={musgo:"#83b76d",seiva:"#bddb91",luz:"#dcf6b7"} as const;
export function posePulmao(passo:number,sinal?:number){const u=sinal===undefined?1:Math.min(1,Math.max(0,(passo-sinal)/46)),op=1-u;return {op,raio:.25+.48*u,folhas:op>0?Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+u*.7,r:.23+.45*u,z:.24+.75*u,tam:.09*op})):[]};}
