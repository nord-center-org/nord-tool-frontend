/** Volta das Cinzas: brasa guardada enquanto resta uma vida; no
 * renascimento real, a cinza se eleva como asas e uma coroa de brasas. */
export const PODER_RETORNO=2048;
export const CORES_RETORNO={carvao:"#5d4740",brasa:"#e98a50",luz:"#ffe2a1"} as const;
export function poseRetorno(t:number,passo:number,sinal:number|undefined,carga:number){
 const idade=sinal===undefined?Infinity:passo-sinal,f=Math.max(0,Math.min(1,idade/55)),ativo=idade>=0&&idade<55;
 return {reserva:carga>0&&!ativo,ativo,raio:.4+f*.87,op:1-f,brasas:ativo?Array.from({length:12},(_,i)=>({a:i*Math.PI/6+t*2.8,r:.18+f*.9,z:.18+Math.sin(Math.PI*f)*(.9+(i%3)*.19),tam:.16*(1-f)})):[],asas:ativo?[-1,1].flatMap(l=>[0,1,2,3].map(i=>({l,dist:.27+i*.13+f*.22,z:.36+i*.13+Math.sin(Math.PI*f)*.4,tam:(.16-i*.02)*(1-f)}))):[]};
}
