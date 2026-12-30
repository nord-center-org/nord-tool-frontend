/** Jardim de Esporos: cápsula micelial e filamentos violetas; os alvos
 * com a névoa aprimorada real recebem esporos que sobem e se dissipam. */
export const PODER_FONGO=32768;
export const CORES_FONGO={capa:"#7954a9",micelio:"#b7df9a",esporo:"#c0a1e6"} as const;
export function poseFungo(t:number,id:number,restante=280){
 const f=Math.max(0,Math.min(1,restante/35));return {capa:.14+.025*Math.sin(t*9+id),esporos:Array.from({length:7},(_,i)=>{const u=(t*.85+i/7+id*.07)%1,a=i*Math.PI*2/7+t*.4;return {a,r:.13+.43*u,z:.09+.64*u,tam:(.095-.055*u)*f};})};
}
