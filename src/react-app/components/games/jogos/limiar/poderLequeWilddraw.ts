/** Leque Quebrado: as duas setas de flanco têm aletas de bronze que
 * abrem em voo; somente ângulos diagonais da carta recebem a aparência. */
export const PODER_LEQUE=512;
export const CORES_LEQUE={asa:"#e9ba68",nucleo:"#b87536",rastro:"#ffe5b1"} as const;
export function lequeDaRajada(cartas:readonly string[],offset:number){return cartas.includes("leque")&&Math.abs(Math.abs(offset)-.54)<.001?PODER_LEQUE:0;}
export function poseLeque(t:number,id:number){
 const f=.5+.5*Math.sin(t*16+id*.7);return {abertura:.11+.06*f,asas:[-1,1].map(l=>({l,giro:l*(.28+.22*f)})),rastro:[.14,.29,.45].map((d,i)=>({d,tam:.06-i*.013}))};
}
