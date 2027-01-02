/** Vínculo Solto: dois elos quebrados acompanham o arqueiro em movimento;
 * fragmentos irradiam no disparo real enquanto caminha, sem tocar cadência. */
export const PODER_VINCULO=64;
export const CORES_VINCULO={elo:"#bd9861",quebra:"#f2d6a2",sopro:"#83dbcd"} as const;
export function poseVinculo(t:number,andando:boolean,estalo:number){
 const f=.5+.5*Math.sin(t*11);
 return {elos:[-1,1].map((l,i)=>({l,atrás:.16+(andando?.30+.15*f:0)+.09*estalo,z:.22+.06*Math.sin(t*5+i),tam:.13+.035*estalo,giro:t*2+l*.7})),fragmentos:andando&&estalo>0?Array.from({length:4},(_,i)=>({l:i%2?1:-1,atrás:.25+(1-estalo)*.55+i*.08,tam:.065*estalo})):[]};
}
