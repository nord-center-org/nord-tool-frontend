/** Pulso de Defesa: pequenos escudos de bronze brilham no período real de contra-ataque. */
export const PODER_PULSO_DEFESA=16777216;
export const CORES_DEFESA={bronze:"#ad8252",borda:"#e4c38a",brasa:"#ef9b68"} as const;
export function posePulsoDefesa(t:number,passo:number,ate:number|undefined,estalo:number){const f=Math.min(1,Math.max(0,(ate??0)-passo)/22);return {f,placas:f>0?[0,1].map(i=>({a:t*.6+i*Math.PI,r:.56,z:.53,tam:.16*f})):[],fagulhas:f>0&&estalo>.05?[0,1,2].map(i=>({d:.48+i*.12,l:(i-1)*.075,tam:.07*estalo*f})):[]};}
