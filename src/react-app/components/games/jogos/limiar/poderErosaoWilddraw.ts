/** Limiar de Erosão: a borda marca precisamente o alcance real de 2,2.
 * A poeira corroída circula para dentro e a onda nasce no pulso do motor. */
export const PODER_EROSAO=2;
export const RAIO_EROSAO=2.2;
export const CORES_EROSAO={contorno:"#779f45",corrosao:"#cbe769",centro:"#bfd69a"} as const;
export function poseErosao(t:number,passo:number){
 const fase=((passo%22)+22)%22/22;
 const onda=1-fase;
 return {raio:RAIO_EROSAO,pulso:RAIO_EROSAO*(.45+.55*fase),brilho:onda,
  fragmentos:Array.from({length:12},(_,i)=>{const a=i*Math.PI/6+t*.5;const k=(fase+i/12)%1;return {a,raio:RAIO_EROSAO*(1-.36*k),altura:.035+.08*Math.sin(Math.PI*k),tam:.055+.035*onda};})};
}
