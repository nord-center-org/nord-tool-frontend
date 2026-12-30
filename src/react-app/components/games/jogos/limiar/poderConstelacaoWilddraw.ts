/** Queda de Constelações: a colisão real inicia clarão, rastro celeste
 * residual, dupla onda e detritos que pousam. Sem atrasar o dano do motor. */
export const VISUAL_CONSTELACAO=32;
export const CORES_CONSTELACAO={nucleo:"#f5f1bf",trilha:"#ac8cff",choque:"#ffbd62"} as const;
export const DURACAO_CONSTELACAO=.7;
export function poseConstelacao(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/DURACAO_CONSTELACAO)),op=1-f,onda1=r*(.16+.84*Math.min(1,f*1.7)),onda2=r*(.10+.90*Math.max(0,Math.min(1,(f-.18)*1.45)));
 return {op,onda1,onda2,clarão:Math.max(0,1-t/.16),rastro:Array.from({length:5},(_,i)=>({x:-i*.20*op,y:i*.12*op,z:.38+i*.40*op,tam:(.20-i*.023)*op})),detritos:Array.from({length:9},(_,i)=>({a:i*Math.PI*2/9+.25,r:r*(.12+.76*f),z:.08+.7*Math.sin(f*Math.PI)*(1+i%3*.2),tam:(.085+i%3*.022)*op}))};
}
