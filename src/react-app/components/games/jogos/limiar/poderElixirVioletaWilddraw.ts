/** Elixir Violeta: cápsula de ametista se rompe numa névoa espiral. */
export const EFEITO_ELIXIR_VIOLETA=32768;
export const CORES_ELIXIR_VIOLETA={ametista:"#73548e",nuvem:"#b593c7",luz:"#d9b9e8"} as const;
export function poseElixirVioleta(t:number,r:number){const u=Math.min(1,Math.max(0,t/.55)),op=1-u;return {op,z:.25+1.75*Math.max(0,1-u*3),tam:.31*op,nuvens:Array.from({length:9},(_,i)=>({a:i*Math.PI*2/9+u*1.3,r:r*(.16+.76*u),z:.15+.55*u,tam:.20*op}))};}
