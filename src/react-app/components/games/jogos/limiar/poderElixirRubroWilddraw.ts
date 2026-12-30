/** Elixir Rubro: meteorito vulcânico com três veios quentes e oito faíscas no consumo. */
export const EFEITO_ELIXIR_RUBRO=8192;
export const CORES_ELIXIR_RUBRO={rocha:"#774031",lava:"#ef7836",brasa:"#ffcb75"} as const;
export function poseElixirRubro(t:number,r:number){const u=Math.min(1,Math.max(0,t/.52)),op=1-u;return {op,z:.30+2*Math.max(0,1-u*3),tam:.32*op,raio:r*(.22+.78*u),veios:[0,1,2].map(i=>({a:i*Math.PI*2/3+t*2,r:.15*op,tam:.075*op})),fagulhas:Array.from({length:8},(_,i)=>({a:i*Math.PI/4,r:r*(.2+.72*u),z:.18+.5*Math.sin(u*Math.PI),tam:.10*op}))};}
