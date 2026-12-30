/** Fragmento Cadente: pequena rocha incandescente e cascalho quando o abate convoca meteoro. */
export const EFEITO_FRAGMENTO_CADENTE=4096;
export const CORES_CADENTE={pedra:"#5e4a42",brasa:"#d58b4c",poeira:"#baaa8b"} as const;
export function poseCadente(t:number,r:number){const u=Math.min(1,Math.max(0,t/.5)),op=1-u;return {op,z:.25+1.55*Math.max(0,1-u*3),tam:.27*Math.max(.1,op),r:r*(.16+.84*u),fragmentos:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+.28,r:r*(.14+.75*u),z:.12+.56*Math.sin(u*Math.PI),tam:.10*op}))};}
