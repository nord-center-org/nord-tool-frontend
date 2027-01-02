/** A Faixa abre uma onda litúrgica no consumo do elixir, quando o motor limpa os projéteis inimigos. */
export const VISUAL_ANISTIA=268435456;
export const CORES_ANISTIA={ouro:"#dcb869",linho:"#fff0d4",selo:"#94cfbd"} as const;
export function poseAnistia(t:number,r:number){const u=Math.min(1,Math.max(0,t/.55)),op=1-u,raio=r*(.20+.8*(1-(1-u)**3));return {raio,op,faixas:Array.from({length:8},(_,i)=>({a:i*Math.PI/4+u*.53,len:.32+.17*Math.sin(u*Math.PI),r:raio,z:.28+.20*Math.sin(i*.7+u*Math.PI),tam:.12*op})),selos:Array.from({length:4},(_,i)=>({a:i*Math.PI/2-u*.4,r:raio*.62,tam:.13*op}))};}
