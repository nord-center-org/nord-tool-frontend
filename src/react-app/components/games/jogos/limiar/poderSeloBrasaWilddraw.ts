/** Selo de Brasa: brasas alaranjadas sobem apenas enquanto a queimadura básica está ativa. */
export const CORES_SELO_BRASA={brasa:"#eb6c32",fuligem:"#765043",luz:"#ffcc78"} as const;
export function poseSeloBrasa(t:number,id:number,rest:number){return Array.from({length:5},(_,i)=>{const u=(t*1.6+i/5+id*.07)%1;return {a:i*Math.PI*2/5+t*.6,r:.24+.12*u,z:.16+.75*u,tam:(.064+.05*Math.sin(u*Math.PI))*Math.min(1,Math.max(0,rest)/20),cor:i%2?CORES_SELO_BRASA.brasa:CORES_SELO_BRASA.luz};});}
