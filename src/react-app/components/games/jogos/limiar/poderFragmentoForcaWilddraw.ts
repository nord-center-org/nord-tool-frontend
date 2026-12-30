/** Fragmento de Força: pedra ferruginosa à frente do arco, que vibra no disparo. */
export const PODER_FRAGMENTO_FORCA=2097152;
export const CORES_FORCA={ferro:"#85604a",corte:"#cda879",faísca:"#f6dfa9"} as const;
export function poseFragmentoForca(t:number,estalo:number){return {d:.43,r:.085+.025*Math.sin(t*5)+.035*estalo,giro:t*1.8,z:.73,fragmentos:estalo>.05?[0,1,2].map(i=>({d:.56+i*.12,l:(i-1)*.08,tam:.065*estalo*(1-i*.17)})):[]};}
