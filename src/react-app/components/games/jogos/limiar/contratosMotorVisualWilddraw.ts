import { type RegraCompetitivaWilddraw } from "./competicaoWilddraw";
import { type QuadroEvento } from "./replayEventoWilddraw";
import { type RegrasCampanhaEconomiaWilddraw } from "./replayCampanhaEconomiaWilddraw";
import { type RegrasCampanhaEconomiaV2 } from "./replayCampanhaEconomiaV2Wilddraw";
import { type RegrasCampanhaEconomiaV3 } from "./replayCampanhaEconomiaV3Wilddraw";
import { type RegrasCampanhaEconomiaV4 } from "./replayCampanhaEconomiaV4Wilddraw";
import { type PrefixoCampanhaEconomiaWilddraw } from "./gravadorCampanhaEconomiaWilddraw";
export type SessaoMotorCompeticaoV2Wilddraw={
 regras:RegraCompetitivaWilddraw;
 prefixo?:{quadros:readonly QuadroEvento[];ticks:number;terminou:boolean};
 guardar:(prefixo:{quadros:QuadroEvento[];ticks:number;terminou:boolean})=>Promise<boolean>;
 podeAvancar?:()=>boolean;
 aoResultadoTreino?:(pontos:number)=>void;
};
export type SessaoMotorEconomiaWilddraw={
  regras:RegrasCampanhaEconomiaWilddraw|RegrasCampanhaEconomiaV2|RegrasCampanhaEconomiaV3|RegrasCampanhaEconomiaV4;
  prefixo?:PrefixoCampanhaEconomiaWilddraw;
  guardar:(prefixo:PrefixoCampanhaEconomiaWilddraw)=>Promise<boolean>;
  podeAvancar?:()=>boolean;
};
export const fonteWilddraw='"Alegreya Wilddraw",Georgia,serif';
export function cartão(texto:string){
  const d=document.createElement("div");d.textContent=texto;return d;
}
