/** Escrita Elemental: runas do elemento real aparecem em três faixas
 * sobre a lâmina, com partículas que acompanham o corte. */
export function poseEscrita(t:number,r:number,n:number){
 const f=Math.max(0,Math.min(1,t/.34)),a=.42+f*Math.PI*1.9,op=1-f;
 return {a,op,z:.39+.21*Math.sin(Math.PI*f),dist:r*(.12+.36*f),runas:Array.from({length:Math.max(3,n*2)},(_,i)=>({d:.06+i*.08,a:a+i*.22,tam:(.055-.004*(i%3))*op,cor:i%Math.max(1,n)}))};
}
