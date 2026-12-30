/** Ventre de Âmbar: cinco gemas cor de mel são absorvidas pelo jogador
 * quando coleta um coração de força; uma joia permanece como memória. */
export const PODER_AMBAR=32768;
export const CORES_AMBAR={mel:"#dd993c",reflexo:"#ffe3a1",sombra:"#955a29"} as const;
export function poseAmbar(t:number,passo:number,sinal:number|undefined,cargas:number){
 const d=sinal===undefined?Infinity:passo-sinal,f=Math.max(0,Math.min(1,d/36)),ativo=d>=0&&d<36;
 return {joia:cargas>0?.085+.035*Math.min(4,cargas):0,gemas:ativo?Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+t*3,r:.72*(1-f),z:.12+.43*f,tam:.095*(1-f)})):[]};
}
