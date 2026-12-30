/** Voo de Sal: dois leques cristalinos se abrem no crítico confirmado,
 * jamais em disparos comuns. Os estilhaços brancos caem em arco. */
export const CORES_VOO_SAL={sal:"#e8e4cf",nucleo:"#fff7df",sombra:"#b7b99c"} as const;
export function poseVooSal(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/.34)),op=1-f;
 return {op,penas:[-1,1].flatMap(l=>[0,1,2,3].map(i=>({x:l*r*(.12+.52*f+i*.11),y:r*(.05+i*.12-f*.24),z:.2+Math.sin(Math.PI*f)*(.4+i*.065),tam:(.11-i*.014)*op,giro:l*(.55+i*.2)})))};
}
