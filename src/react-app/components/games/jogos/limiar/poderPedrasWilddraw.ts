/** Pedras Peregrinas: o meteoro eventual do ataque vira um fragmento
 * rochoso com trilha de poeira e estilhaços parabolicos no impacto real. */
export const VISUAL_PEDRAS=524288;
export const CORES_PEDRAS={rocha:"#74665d",veio:"#e9b475",poeira:"#cdbb98"} as const;
export const DURACAO_PEDRAS=.48;
export function posePedras(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/DURACAO_PEDRAS)),op=1-f;
 return {op,centro:Math.max(0,1-t/.15),rastro:Array.from({length:4},(_,i)=>({x:i*.14*op,y:-i*.09*op,z:.15+i*.28*op,tam:(.18-i*.027)*op})),pedacos:Array.from({length:8},(_,i)=>({a:i*Math.PI/4+.31,dist:r*(.12+.75*f),z:.06+.52*Math.sin(Math.PI*f)*(1+i%2*.3),tam:(.09+i%3*.018)*op}))};
}
