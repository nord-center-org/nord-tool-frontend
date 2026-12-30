/** Voto de Quietude: círculo de concentração cresce com o tempo parado,
 * marcas douradas acendem nos degraus reais e se apagam ao sair do lugar. */
export const PODER_QUIETUDE=65536;
export const CORES_QUIETUDE={pedra:"#829b90",luz:"#f1d694",fundo:"#98c1af"} as const;
export function poseQuietude(t:number,passoParado:number){
 const força=Math.min(.42,Math.max(0,passoParado)/320),cadência=Math.min(.9,Math.max(0,passoParado)/220),n=Math.min(8,Math.floor(cadência/.12));
 return {força,cadência,raio:.54+.45*força/.42,marcas:Array.from({length:n},(_,i)=>({a:i*Math.PI/4+t*.2,tam:.085+.035*força/.42,z:.05+.025*Math.sin(t*3+i)}))};
}
