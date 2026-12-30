/** Chuva Gêmea: dois núcleos opostos deixam rastros distintos no meteoro
 * ampliado. O dano é o único impacto calculado pelo motor, sem duplicação. */
export const VISUAL_CHUVA=1048576;
export const CORES_CHUVA={rocha:"#686681",trilha:"#a69dd8",estilhaço:"#e6b77f"} as const;
export const DURACAO_CHUVA=.55;
export function poseChuva(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/DURACAO_CHUVA)),op=1-f;
 return {op,raio:r*(.22+.78*f),nucleos:[-1,1].map(l=>({x:l*(.35+.18*op),y:l*.13,z:.20+.72*op,tam:.22*Math.max(0,1-t/.19)})),rastros:[-1,1].flatMap(l=>[0,1,2].map(i=>({x:l*(.35+.15*i*op),y:l*(.13+.10*i*op),z:.20+.29*i*op,tam:(.14-i*.023)*op}))),estilhaços:Array.from({length:10},(_,i)=>({a:i*Math.PI/5+.25,r:r*(.12+.78*f),z:.06+.46*Math.sin(Math.PI*f),tam:.10*op}))};
}
