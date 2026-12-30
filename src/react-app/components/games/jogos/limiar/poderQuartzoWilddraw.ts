import {PODER_REFLEXO_COSTAS} from "./poderReflexoCostasWilddraw.ts";
import {PODER_RAMO} from "./poderRamoWilddraw.ts";
import {PODER_PERFURANTE} from "./poderPerfuranteWilddraw.ts";
import {PODER_COMETA} from "./poderCometaWilddraw.ts";
import {PODER_PAR_PONTAS} from "./poderParPontasWilddraw.ts";
import {PODER_LUZ_ESTILHACADA} from "./poderLuzEstilhacadaWilddraw.ts";
import {PODER_ESPIRAL_CURTA} from "./poderEspiralCurtaWilddraw.ts";
import {PODER_ECO} from "./poderEcoWilddraw.ts";
import {PODER_LEQUE} from "./poderLequeWilddraw.ts";
import {PODER_INVERNO} from "./poderInvernoWilddraw.ts";
import {PODER_FONGO} from "./poderFungoWilddraw.ts";
import {PODER_SOLALTO} from "./poderSolaltoWilddraw.ts";
import {PODER_FENDA} from "./poderFendaWilddraw.ts";
import {PODER_BUSSOLA} from "./poderBussolaWilddraw.ts";
import {PODER_BIGORNA} from "./poderBigornaWilddraw.ts";
import {PODER_MERIDIANO} from "./poderMeridianoWilddraw.ts";
/** Voto de Quartzo amplifica todo o dano; a aparência da flecha acompanha
 * o próprio projétil e não muda alcance, RNG, dano ou colisão. */
export const PODER_QUARTZO=1 as const;
export function visualPulsoWilddraw(cartas:readonly string[]){return (cartas.includes("quartzo")?PODER_QUARTZO:0)|(cartas.includes("meridiano")?PODER_MERIDIANO:0)|(cartas.includes("bigorna")?PODER_BIGORNA:0)|(cartas.includes("olho")?PODER_BUSSOLA:0)|(cartas.includes("fratura")?PODER_FENDA:0)|(cartas.includes("solalto")?PODER_SOLALTO:0)|(cartas.includes("fungo")?PODER_FONGO:0)|(cartas.includes("inverno")?PODER_INVERNO:0)|(cartas.includes("veloz")?PODER_LUZ_ESTILHACADA:0);}
export function quadroVisualPulsoWilddraw(v:unknown){return typeof v==="number"&&Number.isInteger(v)&&v>=0?v&(PODER_QUARTZO|PODER_ECO|PODER_MERIDIANO|PODER_BIGORNA|PODER_BUSSOLA|PODER_LEQUE|PODER_FENDA|PODER_SOLALTO|PODER_FONGO|PODER_INVERNO|PODER_ESPIRAL_CURTA|PODER_LUZ_ESTILHACADA|PODER_PAR_PONTAS|PODER_COMETA|PODER_PERFURANTE|PODER_RAMO|PODER_REFLEXO_COSTAS):0;}
export const CORES_QUARTZO={rocha:"#a6d6dc",luz:"#f3fff0",sombra:"#4da3b8",ouro:"#fff1ba"} as const;
export function poseQuartzo(t:number,id:number){
 const f=t*12+id*.73;
 return {brilho:.85+.15*Math.sin(f),torcao:Math.sin(f*.62)*.14,cauda:Array.from({length:3},(_,i)=>({dist:.15+i*.105,largura:.063-i*.012,desvio:Math.sin(f-i*.9)*(.025+i*.018)}))};
}
export function impactoQuartzo(t:number,r:number){
 const u=Math.max(0,Math.min(1,t/.48)),abertura=1-(1-u)**3,desaparece=1-u;
 return {r:r*(.35+1.2*abertura),op:desaparece,fragmentos:Array.from({length:6},(_,i)=>({a:i*Math.PI/3+.19,dist:r*(.12+.90*abertura),altura:.38+.38*Math.sin(Math.PI*u),tam:.11*desaparece}))};
}
