/** Mariposa Violeta: pétalas de jacarandá arredondadas, nuvem persistente no contato. */
export const MARIPOSA_VIOLETA=3,EFEITO_MARIPOSA_VIOLETA=1024;
export const CORES_VIOLETA={asa:"#805d9d",mancha:"#c39dd1",corpo:"#503e65",luz:"#d9bde2"} as const;
export function poseMariposaVioleta(t:number,passo:number,sinal:number|undefined,i:number){const f=typeof sinal!=="number"?0:Math.max(0,1-(passo-sinal)/19),a=t*.48+i*2.399,b=Math.sin(t*13+i);return {a,r:1.05+.10*f,z:.66+.14*Math.sin(t*2.4+i),asas:[-1,1].map(l=>({l,abertura:.15+.09*b,z:.12*b,giro:l*(.18+.20*b)})),f};}
export function impactoVioleta(t:number,r:number){const u=Math.min(1,Math.max(0,t/.48));return {op:1-u,nuvens:Array.from({length:7},(_,i)=>({a:i*Math.PI*2/7+u*.6,r:r*(.25+.7*u),z:.18+.46*u,tam:.145*(1-u)}))};}
