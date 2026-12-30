/** Halo em Marcha: eclipse de bronze e violeta parte do arqueiro no
 * instante em que o motor aplica a área real. */
export const VISUAL_HALO=1024;
export const DURACAO_HALO=.50;
export const CORES_HALO={anel:"#e6af73",sombra:"#48345d",raio:"#cfb8ff"} as const;
export function poseHalo(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/DURACAO_HALO)),raio=r*(.22+.78*(1-(1-f)**2)),op=1-f;
 return {raio,op,segundo:raio*.84,raios:Array.from({length:12},(_,i)=>({a:i*Math.PI/6+t*2.6,r:raio,tam:.16*op,z:.075+.16*Math.sin(Math.PI*f)}))};
}
