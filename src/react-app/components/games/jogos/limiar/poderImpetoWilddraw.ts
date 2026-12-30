/** Gole de Ímpeto: fita carmesim e escamas douradas enquanto o frenesi do elixir está ativo. */
export const PODER_IMPETO=33554432;
export const CORES_IMPETO={fita:"#c95646",ouro:"#f3bb65",luz:"#ffdf9e"} as const;
export function poseImpeto(t:number,passo:number,ate:number|undefined,estalo:number){const f=Math.min(1,Math.max(0,(ate??0)-passo)/22);return {f,fitas:f>0?Array.from({length:6},(_,i)=>({a:t*5+i*Math.PI/3,r:.47+.08*Math.sin(t*6+i),z:.35+(i%3)*.19,tam:.11*f})):[],fagulhas:f>0&&estalo>.05?[0,1,2,3].map(i=>({d:.5+i*.08,l:(i%2?1:-1)*.07,tam:.08*estalo*f})):[]};}
