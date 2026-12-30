/** Mariposa Polar: asas de gelo estreitas, pontas de geada e cristais no ataque. */
export const MARIPOSA_POLAR=4,EFEITO_MARIPOSA_POLAR=2048;
export const CORES_POLAR={asa:"#88bdde",nervo:"#deeffa",corpo:"#537f9d",luz:"#e4f6ff"} as const;
export function poseMariposaPolar(t:number,passo:number,sinal:number|undefined,i:number){const f=typeof sinal!=="number"?0:Math.max(0,1-(passo-sinal)/19),a=-t*.53+i*2.399,b=Math.sin(t*18+i);return {a,r:1.12+.11*f,z:.92+.11*Math.sin(t*3+i),asas:[-1,1].map(l=>({l,abertura:.17+.055*b,z:.11*b,giro:l*(.53+.2*b)})),f};}
export function impactoPolar(t:number,r:number){const u=Math.min(1,Math.max(0,t/.42));return {op:1-u,cristais:Array.from({length:6},(_,i)=>({a:i*Math.PI/3,r:r*(.25+.6*u),z:.18,altura:.25*(1-u),tam:.085*(1-u)}))};}
