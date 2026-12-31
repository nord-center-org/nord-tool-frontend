/** Sol de Vidro: brasa aprimorada forma núcleo vítreo solar; a criatura
 * realmente incendiada ganha cinco chamas de vidro orbitais. */
export const PODER_SOLALTO=8192;
export const CORES_SOLALTO={nucleo:"#ffe1a1",vidro:"#ef7140",borda:"#ffb759"} as const;
export function poseSolalto(t:number,id:number,restante=170){
 const f=Math.max(0,Math.min(1,restante/30));return {giro:t*4+id*.77,brilho:.7+.3*Math.sin(t*20+id),chamas:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+t*.85,r:.30+.07*Math.sin(t*7+i),z:.15+.33*(.5+.5*Math.sin(t*9+i)),tam:(.13+.05*Math.sin(t*11+i))*f}))};
}
