import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
/** Faroleiro de Prisma: lanterna de vidro dourada com armação e faíscas;
 * um feixe prismático cai na área do ataque real do familiar. */
export const VISUAL_FAROLEIRO=131072;
export const CORES_FAROLEIRO={metal:"#b28c47",vidro:"#fff1ad",luz:"#e9f8f3"} as const;
export function indicesFaroleiro(cartas:readonly string[],limite:number){
 if(!limite||!cartas.includes("faroleiro"))return [];const out:number[]=[];let n=0;
 for(const id of cartas){const e=CARTA_LIMIAR[id]?.efeito;if(!e)continue;if(e.familiar&&n<limite){if(id==="faroleiro")out.push(n);n++;}if(e.a?.familiarRei&&n<limite)n++;}
 return out;
}
export function poseFaroleiro(t:number,passo:number,sinal:number|undefined,i:number){
 const d=sinal===undefined?Infinity:passo-sinal,f=d>=0&&d<20?1-d/20:0;
 return {a:-t*.53+i*2.399,r:.91+.07*Math.sin(t*2.2+i),z:.62+.12*Math.sin(t*3+i)+f*.2,brilho:.12+.05*f,ataque:f};
}
export function impactoFaroleiro(t:number,r:number){
 const f=Math.max(0,Math.min(1,t/.34));return {op:1-f,r:r*(.25+.75*f),altura:.95*(1-f),raios:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5+t,r:r*(.15+.8*f),tam:.09*(1-f)}))};
}
