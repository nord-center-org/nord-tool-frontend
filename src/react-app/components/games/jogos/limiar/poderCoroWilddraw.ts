/** Coro dos Vigias: selo de maestro com quatro marcas; na ação real
 * dos familiares, as ondas de ressonância acompanham o impacto. */
export const PODER_CORO=4096;
export const VISUAL_CORO=262144;
export const CORES_CORO={selo:"#d79b52",runa:"#f4d687",onda:"#8ce8d1"} as const;
export function poseCoro(t:number,passo:number,sinal?:number){
 const idade=sinal===undefined?Infinity:passo-sinal,ataque=idade>=0&&idade<18?1-idade/18:0;
 return {ataque,marcas:Array.from({length:4},(_,i)=>({a:t*.6+i*Math.PI/2,r:.53+.25*ataque,z:.13+.08*Math.sin(t*4+i),tam:.095+.065*ataque}))};
}
export function impactoCoro(t:number,r:number){const f=Math.max(0,Math.min(1,t/.34));return {op:1-f,raios:[r*(.28+.72*f),r*(.15+.68*f),r*(.09+.51*f)]};}
