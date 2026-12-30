/** Ordem do Guardião: medalhão de guarda no local de cada ataque efetivamente amplificado. */
export const EFEITO_ORDEM_GUARDIAO=4;
export const CORES_ORDEM={ouro:"#e1bb75",latão:"#95713d",selo:"#f7e4bd"} as const;
export function poseOrdem(t:number,r:number){const u=Math.min(1,Math.max(0,t/.42)),op=1-u;return {op,raio:r*(.48+.5*u),z:.62+.45*u,medalha:.19*op,marcas:[0,1,2,3].map(i=>({a:i*Math.PI/2+u*.5,r:r*(.33+.49*u),tam:.10*op}))};}
