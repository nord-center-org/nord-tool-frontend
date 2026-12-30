/** Lago de Inverno: lança facetada de gelo; pilares translúcidos
 * brotam do chão no congelamento real e encolhem quando a prisão termina. */
export const PODER_INVERNO=65536;
export const CORES_INVERNO={gelo:"#7ccbe4",cristal:"#c1f0ff",base:"#5a95c8"} as const;
export function poseInverno(t:number,id:number,restante:number,raio=.34){
 const f=Math.max(0,Math.min(1,restante/14));
 return {r:raio+.23,cristais:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+id*.19,r:raio+.07,z:(.17+i%3*.09)*f,tam:(.10+i%2*.035)*f,h:(.22+i%3*.10)*f,cor:i%2?CORES_INVERNO.gelo:CORES_INVERNO.cristal})),brilho:.1+.02*Math.sin(t*10+id)};
}
