/** O coração vegetal brota quando a coleta aumenta a vida máxima, não quando a vida apenas é curada. */
export const CORES_NUTRE={folha:"#66b96e",nervo:"#d3eba4",semente:"#5f9663"} as const;
export function poseNutre(passo:number,sinal?:number){const u=sinal===undefined?1:Math.min(1,Math.max(0,(passo-sinal)/55)),op=1-u,raio=.24+.61*Math.sin(u*Math.PI*.5);return {op,raio,folhas:op>0?Array.from({length:6},(_,i)=>({a:i*Math.PI/3+u*.4,r:raio,z:.18+u*.95,tam:(.08+.08*Math.sin(u*Math.PI))*op})):[],semente:op>0?{z:.50+u*.8,tam:.16*op}:undefined};}
