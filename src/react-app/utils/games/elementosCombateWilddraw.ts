export { type MemoriaElementoWilddraw } from "./contratosElementosCombateWilddraw.ts";
import { type MemoriaElementoWilddraw } from "./contratosElementosCombateWilddraw.ts";
import type {Elemento} from "./cartasLimiar.ts";
import type {BiomaLimiar,MonstroLimiar} from "./tiposEstadoLimiarWilddraw.ts";
import {AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW} from "../../components/games/jogos/limiar/defesaTipadaWilddraw.ts";
export const FRAQUEZA_ELEMENTAL_BIOMA_WILDDRAW:Readonly<Record<BiomaLimiar,Elemento>>={jardim:"brasa",geada:"brasa",eclipse:"faísca","brejo-sinos":"faísca","costa-afundada":"faísca","mina-ambar":"gelo","desfiladeiro-sal":"brasa","forja-submersa":"gelo","picos-vidro":"brasa","deserto-cinza":"gelo","falesias-cobre":"névoa","biblioteca-viva":"brasa","campo-esporos":"brasa","bosque-invertido":"brasa","bastilha-trovao":"névoa","recife-madreperola":"faísca","salao-espelhos":"névoa","pomar-celeste":"brasa","vale-ossadas":"faísca","cratera-rubra":"gelo"};

export type ReacaoElementoWilddraw={nome:string;dano:number};
const ELEMENTOS_VALIDOS=new Set<Elemento>(["brasa","gelo","faísca","névoa"]);
/** The physical part of an infused weapon remains neutral. Only 35% of its
 * direct damage is elemental; actual secondary effects use the full affinity. */
export function fatorElementoCriaturaWilddraw(bioma:BiomaLimiar,m:Pick<MonstroLimiar,"tipo"|"classe">,el:Elemento,molhado=false){
 const forte=m.tipo==="colosso"?.20:m.classe==="elite"?.24:m.classe==="forte"?.21:.15;
 const fraco=m.tipo==="colosso"?.10:m.classe==="elite"?.15:.20;
 const a=el===AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW[bioma]?1-forte:el===FRAQUEZA_ELEMENTAL_BIOMA_WILDDRAW[bioma]?1+fraco:1;
 return Math.max(.65,Math.min(1.35,a*(molhado?(el==="faísca"?1.15:el==="brasa"?.85:1):1)));
}
export function fatorImpactoElementalWilddraw(bioma:BiomaLimiar,m:Pick<MonstroLimiar,"tipo"|"classe">,els:readonly Elemento[],molhado=false){
 const unicos=[...new Set(els)];if(!unicos.length)return 1;
 return .65+.35*unicos.reduce((n,el)=>n+fatorElementoCriaturaWilddraw(bioma,m,el,molhado),0)/unicos.length;
}
/** General reactions come from two successive real elemental contacts or wet
 * terrain, not from merely having cards. No reaction when a Q33 fusion fired. */
export function reacaoElementoWilddraw(anterior:MemoriaElementoWilddraw|undefined,els:readonly Elemento[],passo:number,pronto:number,molhado:boolean,fusao:boolean):ReacaoElementoWilddraw|undefined{
 if(!els.length||fusao||passo<pronto)return;
 if(molhado&&els.includes("faísca"))return {nome:"Condução na água",dano:.12};
 if(!anterior||anterior.ate<=passo)return;
 for(const el of els){if(el===anterior.el)continue;const par=new Set([el,anterior.el]);
  if(par.has("brasa")&&par.has("gelo"))return {nome:"Reação térmica",dano:.15};
  if(par.has("brasa")&&par.has("névoa"))return {nome:"Combustão",dano:.12};
  if(par.has("gelo")&&par.has("faísca"))return {nome:"Fratura elétrica",dano:.12};
 }
}
export function memorizarElementoWilddraw(els:readonly Elemento[],passo:number):MemoriaElementoWilddraw|undefined{
 const el=els.find(x=>ELEMENTOS_VALIDOS.has(x));return el?{el,ate:passo+120}:undefined;
}
