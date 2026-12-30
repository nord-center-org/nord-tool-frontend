import type {JogadorLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import {BONUS_RELIQUIAS_WILDDRAW,type TierReliquiaWilddraw} from "./catalogoReliquiasWilddraw.ts";
export {BONUS_RELIQUIAS_WILDDRAW,ehTierReliquia,reliquiaEquipadaWilddraw,type TierReliquiaWilddraw,type ReliquiaEquipadaWilddraw} from "./catalogoReliquiasWilddraw.ts";
export function aplicarReliquiaWilddraw(j:JogadorLimiar,tier:TierReliquiaWilddraw){
  const {vida,arma,cadencia}=BONUS_RELIQUIAS_WILDDRAW[tier];
  j.teto+=vida;j.hp+=vida;
  j.a.arma=(j.a.arma??0)+arma;
  j.a.cadência=(j.a.cadência??0)+cadencia;
}
