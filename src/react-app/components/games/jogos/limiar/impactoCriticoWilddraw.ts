/** Reflexo visual de um crítico realmente calculado pelo motor: não consome RNG, não altera dano. */
export function poseImpactoCriticoWilddraw(t:number,dano:number){
 const vida=.48,f=Math.max(0,Math.min(1,t/vida)),escala=Math.max(.7,Math.min(1.9,Math.sqrt(Math.max(0,dano)/18)));
 const op=(1-f)**1.7,raio=escala*(.16+1.02*(1-(1-f)**3));
 const faiscas=Array.from({length:10},(_,i)=>{
   const a=i*Math.PI*.2+.18,dist=escala*(.15+.92*(1-(1-f)**2))*(i%2?.75:1);
   return {x:Math.cos(a)*dist,y:Math.sin(a)*dist,z:.4+escala*(.65*Math.sin(f*Math.PI)),giro:a,tam:op*escala*(i%2?.042:.075)};
 });
 return {op,raio,escala,faiscas,vivo:t>=0&&t<vida&&dano>0};
}