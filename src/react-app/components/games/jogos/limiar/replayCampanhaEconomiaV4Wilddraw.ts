import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {aplicarReliquiaWilddraw,ehTierReliquia,type TierReliquiaWilddraw} from "./reliquiasWilddraw.ts";
import {criarCampanhaEconomiaV3,regrasCampanhaEconomiaV3Validas,terminouCampanhaEconomiaV3,passoCampanhaEconomiaV3,receitaCampanhaEconomiaV3,type RegrasCampanhaEconomiaV3} from "./replayCampanhaEconomiaV3Wilddraw.ts";
import {LIMITE_TICKS_ECONOMIA_WILDDRAW,LIMITE_QUADROS_ECONOMIA_WILDDRAW,type QuadroCampanhaEconomiaWilddraw} from "./replayCampanhaEconomiaWilddraw.ts";

export const VERSAO_CAMPANHA_ECONOMIA_V4="campanha-reliquia-v4" as const;
export type ReliquiaOficialV4={id:string;raridade:TierReliquiaWilddraw};
export type RegrasCampanhaEconomiaV4=Omit<RegrasCampanhaEconomiaV3,"versao">&{versao:typeof VERSAO_CAMPANHA_ECONOMIA_V4;reliquia:ReliquiaOficialV4|null};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const inteiro=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const invalido=()=>Error("Replay economico V4 invalido.");
export function validarReliquiaOficialV4(v:unknown):v is ReliquiaOficialV4|null{
 return v===null||obj(v)&&Object.keys(v).length===2&&typeof v.id==="string"&&/^wilddraw-v2-[1-9][0-9]{0,18}-(?:[1-5]|participacao)$/.test(v.id)&&ehTierReliquia(v.raridade);
}
function baseV3(v:unknown):RegrasCampanhaEconomiaV3|undefined{
 if(!obj(v)||Object.keys(v).length!==10||v.versao!==VERSAO_CAMPANHA_ECONOMIA_V4||!validarReliquiaOficialV4(v.reliquia))return;
 const base=Object.fromEntries(Object.entries(v).filter(([k])=>k!=="reliquia"));
 const r={...base,versao:"campanha-aprimorada-v3"};
 return regrasCampanhaEconomiaV3Validas(r)?r:undefined;
}
export function regrasCampanhaEconomiaV4Validas(v:unknown):v is RegrasCampanhaEconomiaV4{return !!baseV3(v);}
/** V4 is a new immutable ruleset. The server freezes a confirmed award;
 * no local history, selected tier, or economy/ranking score comes from the client.
 * Gear-based difficulty remains exactly V3; the unique relic is a campaign bonus. */
export function criarCampanhaEconomiaV4(regras:RegrasCampanhaEconomiaV4){
 const base=baseV3(regras);if(!base)throw invalido();
 const x=criarCampanhaEconomiaV3(base);
 if(regras.reliquia)aplicarReliquiaWilddraw(x.exec.estado.jogadores[0],regras.reliquia.raridade);
 return {exec:x,regras:structuredClone(regras)};
}
export const terminouCampanhaEconomiaV4=(x:ReturnType<typeof criarCampanhaEconomiaV4>)=>terminouCampanhaEconomiaV3(x.exec);
export const passoCampanhaEconomiaV4=(x:ReturnType<typeof criarCampanhaEconomiaV4>,q:QuadroCampanhaEconomiaWilddraw)=>passoCampanhaEconomiaV3(x.exec,q);
export const receitaCampanhaEconomiaV4=(x:ReturnType<typeof criarCampanhaEconomiaV4>,ticks:number)=>receitaCampanhaEconomiaV3(x.exec,ticks);
export function verificarReplayCampanhaEconomiaV4(regras:RegrasCampanhaEconomiaV4,quadros:unknown){
 if(!Array.isArray(quadros)||quadros.length<1||quadros.length>LIMITE_QUADROS_ECONOMIA_WILDDRAW)throw invalido();
 const x=criarCampanhaEconomiaV4(regras);let ticks=0;
 for(const q of quadros){
  if(!Array.isArray(q)||q.length!==6)throw invalido();
  const [n,a,b,btn,c,esp]=q;
  if(!inteiro(n,1,LIMITE_TICKS_ECONOMIA_WILDDRAW-ticks)||!inteiro(a,-127,127)||!inteiro(b,-127,127)||!inteiro(btn,0,3)||
   !(c===null||typeof c==="string"&&n===1&&c.length<=80&&Object.hasOwn(CARTA_LIMIAR,c))||typeof esp!=="boolean"||esp&&n!==1)throw invalido();
  ticks+=n;for(let i=0;i<n;i++)passoCampanhaEconomiaV4(x,[n,a,b,btn,c,esp]);
 }
 return receitaCampanhaEconomiaV4(x,ticks);
}
