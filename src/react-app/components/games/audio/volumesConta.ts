import { BARRAMENTOS, lerVolumes } from "./mixagem.ts";
import { som } from "./sintetizador.ts";
export const armazenamento=()=>{try{return window.localStorage;}catch{return null;}};
export function aplicarVolumesDaConta(conta?:number|string|null){const v=lerVolumes(armazenamento(),conta);for(const b of BARRAMENTOS)som.definirVolumeBarramento(b,v[b]);}
