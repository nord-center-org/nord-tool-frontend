/** Fenda na Rocha: ponta espectral deixa um risco violeta e a superfície
 * da barreira cintila apenas quando o pulso entra de fato na pedra. */
export const PODER_FENDA=4096;
export const VISUAL_FENDA_PEDRA=2048;
export const CORES_FENDA={nucleo:"#a394d9",borda:"#e2b8fa",rachadura:"#925deb"} as const;
export function poseFenda(t:number,id:number){return {raio:.1+.025*Math.sin(t*17+id),riscos:[.17,.34,.51].map((d,i)=>({d,tam:.073-i*.016}))};}
export function impactoFenda(t:number,r:number){const f=Math.max(0,Math.min(1,t/.34));return Array.from({length:7},(_,i)=>({a:i*Math.PI*2/7+.2,dist:r*(.16+.8*f),tam:.09*(1-f),z:.1+.13*Math.sin(Math.PI*f)}));}
