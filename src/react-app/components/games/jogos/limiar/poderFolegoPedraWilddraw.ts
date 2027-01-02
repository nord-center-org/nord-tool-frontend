/** Fôlego de Pedra: ombreiras de basalto e respiração pesada; poeira
 * nasce nos passos (não enquanto o personagem está parado). */
export const PODER_FOLEGO_PEDRA=32;
export const CORES_PEDRA={placa:"#596a63",borda:"#9a9c79",poeira:"#b9a98c"} as const;
export function poseFolegoPedra(t:number,andando:boolean,hp:number,teto:number,tiro:number){
 const vida=Math.max(0,Math.min(1,hp/Math.max(1,teto))),pulso=.5+.5*Math.sin(t*4);
 return {largura:.16+.045*vida,altura:.12+.035*pulso+.035*tiro,poeira:andando?Array.from({length:4},(_,i)=>{const f=(t*4+i/4)%1;return {lado:i%2?1:-1,dist:.17+.38*f,tam:.095*(1-f),z:.035+.16*Math.sin(Math.PI*f)};}):[]};
}
