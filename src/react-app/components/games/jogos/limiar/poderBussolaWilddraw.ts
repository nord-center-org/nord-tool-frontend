/** Semente Bússola: semente com nervuras orientadas pela velocidade real
 * do pulso teleguiado. A animação é passiva, não altera o algoritmo de mira. */
export const PODER_BUSSOLA=256;
export const CORES_BUSSOLA={semente:"#46a66b",nervo:"#e0d493",rastro:"#73e9b2"} as const;
export function poseBussola(t:number,id:number){
 const f=t*15+id*.7;return {giro:Math.sin(f)*.12,casca:.14+.025*Math.sin(f*.5),nervos:[-1,1].map(l=>({l,dist:.11,desvio:.09*l})),rastro:Array.from({length:4},(_,i)=>({d:.16+.12*i,l:Math.sin(f-i*.7)*(.026+i*.017),tam:.072-i*.012}))};
}
