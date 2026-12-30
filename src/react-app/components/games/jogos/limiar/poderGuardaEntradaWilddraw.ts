/** Guarda de Entrada forma um círculo de espadas curtas ao iniciar cada estágio. */
export const EFEITO_GUARDA_ENTRADA=16;
export const CORES_GUARDA_ENTRADA={aço:"#d1e4e7",bronze:"#b68a53",punho:"#514439",luz:"#e8edc5"} as const;
export function poseGuardaEntrada(t:number,r:number){const u=Math.min(1,Math.max(0,t/.52)),op=1-u;return {op,raio:r*(.18+.82*(1-(1-u)**3)),espadas:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+u*.44,r:r*(.25+.65*u),z:.25+.70*Math.sin(u*Math.PI),tam:.34*op}))};}
