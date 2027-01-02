/** Passo do Colibri: pequenas asas verde-esmeralda vibram em marcha
 * e abrem no esquive real; o corpo acompanha a redução de raio físico. */
export const PODER_COLIBRI=256;
export const ESCALA_COLIBRI=.905;
export const CORES_COLIBRI={asa:"#28b99c",pena:"#67e9d1",brilho:"#e1fff0"} as const;
export function poseColibri(t:number,andando:boolean,esquiva:boolean){
 const f=Math.sin(t*(andando?30:13)),abertura=esquiva?.43:andando?.23+.09*f:.11+.035*f;
 return {asas:[-1,1].flatMap(l=>[0,1,2].map(i=>({l,dist:abertura+i*.07,atrás:.12+i*.075,z:.55+i*.07+.04*f,tam:.13+(esquiva?.055:0)-i*.017,giro:l*(.5+.30*f)}))),rastro:esquiva?Array.from({length:5},(_,i)=>({dist:.18+i*.15,tam:.12-i*.018})):[]};
}
