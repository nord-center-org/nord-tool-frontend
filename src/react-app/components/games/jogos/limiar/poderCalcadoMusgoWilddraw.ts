/** Calçado de Musgo: pisadas alternadas se desfazem em pequenos tufos durante deslocamento real. */
export const PODER_CALCADO_MUSGO=8388608;
export const CORES_CALCADO={musgo:"#58814c",folha:"#90b36d",terra:"#6d6244"} as const;
export function poseCalcado(t:number,andando:boolean){if(!andando)return[];return Array.from({length:4},(_,i)=>{const u=(t*3+i/4)%1;return {d:.10+u*.57,l:(i%2?1:-1)*.115,tam:.09*(1-u),giro:(i%2?1:-1)*.15,cor:i%2?CORES_CALCADO.folha:CORES_CALCADO.musgo};});}
