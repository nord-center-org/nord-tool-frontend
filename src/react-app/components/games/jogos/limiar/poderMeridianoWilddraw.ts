/** Meridiano Vivo: feixe perfurante pulsa sobre a trajetória do ataque carregado.
 * O comprimento visual não modifica colisões. */
export const PODER_MERIDIANO=4;
export const CORES_MERIDIANO={nucleo:"#fff5cc",borda:"#ffad38",arco:"#e26e27"} as const;
export function poseMeridiano(t:number,id:number,dist?:number){
 const f=.5+.5*Math.sin(t*24+id*.71),comp=Math.max(.16,Math.min(1.8,dist??1.8));
 return {comp,largura:.085+.035*f,nucleo:.045+.012*f,arcos:[.15,.48,.81].map((k,i)=>({dist:comp*k,raio:.11+.04*Math.sin(t*16+i)}))};
}
