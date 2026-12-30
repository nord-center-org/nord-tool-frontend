/** Janela Aberta: vento com três lâminas de ar nas laterais das pernas
 * e um clarão curto junto ao arco no disparo acelerado. */
export const PODER_JANELA=128;
export const CORES_JANELA={ar:"#75e6d5",luz:"#d4fff5",cadencia:"#f3cf77"} as const;
export function poseJanela(t:number,andando:boolean,tiro:number){
 return {vento:andando?Array.from({length:6},(_,i)=>{const f=(t*5+Math.floor(i/2)/3)%1;return {lado:i%2?1:-1,dist:.28+.65*f,larg:.17+.13*(1-f),alt:.075+.10*Math.sin(Math.PI*f),tam:.05*(1-f)};}):[],clarão:tiro>0?Array.from({length:3},(_,i)=>({a:i*Math.PI*2/3+t*5,dist:.18+.28*(1-tiro),tam:.085*tiro})):[]};
}
