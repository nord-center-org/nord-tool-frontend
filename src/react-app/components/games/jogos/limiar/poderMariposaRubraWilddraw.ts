import {MARIPOSA_POLAR} from "./poderMariposaPolarWilddraw.ts";
import {MARIPOSA_VIOLETA} from "./poderMariposaVioletaWilddraw.ts";
import {MARIPOSA_DOURADA} from "./poderMariposaDouradaWilddraw.ts";
import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
/** Mariposa Rubra — asas de cobre e veludo carmesim, ataque de brasa no alvo real. */
export const MARIPOSA_RUBRA=1,EFEITO_MARIPOSA_RUBRA=256;
export const CORES_RUBRA={asa:"#b84439",borda:"#d89155",corpo:"#6f4142",olho:"#ffce7d",faísca:"#e88e40"} as const;
const ESTILOS:Readonly<Record<string,number>>={pbrasa:MARIPOSA_RUBRA,praio:MARIPOSA_DOURADA,pveneno:MARIPOSA_VIOLETA,pgelo:MARIPOSA_POLAR};
export function estilosMariposas(cartas:readonly string[],limite:number){if(!limite||!cartas.some(id=>ESTILOS[id]))return undefined;const out:number[]=[];for(const id of cartas){const e=CARTA_LIMIAR[id]?.efeito;if(!e)continue;if(e.familiar&&out.length<limite)out.push(ESTILOS[id]??0);if(e.a?.familiarRei&&out.length<limite)out.push(0);}return out.some(Boolean)?out:undefined;}
export function poseMariposaRubra(t:number,passo:number,sinal:number|undefined,i:number){const f=typeof sinal!=="number"?0:Math.max(0,1-(passo-sinal)/19),a=t*.76+i*2.399,b=Math.sin(t*19+i);return {a,r:1.05+.10*f,z:.78+.11*Math.sin(t*4+i),asas:[-1,1].map(l=>({l,abertura:.145+.085*b,z:.13*b,giro:l*(.32+.22*b)})),f};}
export function impactoRubra(t:number,r:number){const u=Math.min(1,Math.max(0,t/.40));return {op:1-u,chamas:Array.from({length:5},(_,i)=>({a:i*Math.PI*2/5,r:r*(.15+.7*u),z:.23+.50*Math.sin(u*Math.PI),tam:.095*(1-u)}))};}
