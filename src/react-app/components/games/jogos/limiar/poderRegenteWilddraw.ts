import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
/** Regente de Cristal: familiar coroado e pulso próprio, apenas quando esse
 * familiar realmente ataca. A ordem das cartas reconstrói o índice em saves. */
export const VISUAL_REGENTE=16;
export const CORES_REGENTE={prisma:"#47abd4",coroa:"#d4a145",pulso:"#edfbff"} as const;
export function indicesRegente(cartas:readonly string[],limite:number){
 if(!limite||!cartas.includes("regente"))return [];const resultado:number[]=[];let indice=0;
 for(const id of cartas){const e=CARTA_LIMIAR[id]?.efeito;if(!e)continue;if(e.familiar&&indice<limite)indice++;if(e.a?.familiarRei&&indice<limite)resultado.push(indice++);}
 return resultado;
}
export function poseRegente(t:number,passo:number,sinal:number|undefined,i:number){
 const idade=sinal===undefined?Infinity:passo-sinal,ataque=idade>=0&&idade<18?1-idade/18:0;
 return {a:t*.62+i*2.399,r:.83+.08*Math.sin(t*2+i),z:.75+.12*Math.sin(t*4+i)+ataque*.19,ataque,asas:[-1,1].map(lado=>({lado,abertura:.20+ataque*.17+.045*Math.sin(t*9)}))};
}
export function impactoRegente(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/.48));return {raio:r*(.32+.68*f),altura:.65*(1-f),fragmentos:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+t*3,r:r*(.3+.65*f),tam:.10*(1-f)}))};
}
