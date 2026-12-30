/** A ficha gira como uma moeda de latão; o brilho só aparece numa esquiva real. */
export const PODER_FORTUNA=262144;
export const CORES_FORTUNA={latão:"#bd8d42",relevo:"#f5dda2",luz:"#ffefb5"} as const;
export function poseFortuna(t:number,passo:number,sinal?:number){const u=sinal===undefined?0:Math.max(0,1-(passo-sinal)/28),a=t*1.45;return {a,r:.64,z:.83+.07*Math.sin(t*2.4),largura:.12*Math.max(.17,Math.abs(Math.cos(t*3))),estrelas:u>0?Array.from({length:6},(_,i)=>({a:i*Math.PI/3+t*.6,r:.38+(1-u)*.68,tam:.09*u})):[]};}
