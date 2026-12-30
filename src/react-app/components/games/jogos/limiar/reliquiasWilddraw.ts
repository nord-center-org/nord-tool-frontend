import type { JogadorLimiar } from "../../../../utils/games/limiar.ts";

export const BONUS_RELIQUIAS_WILDDRAW={
  lendaria:{vida:25,arma:.25,cadencia:.24,descricao:"+25 de vida, +25% de dano do arco e disparos mais rápidos."},
  epica:{vida:15,arma:.20,cadencia:.12,descricao:"+15 de vida, +20% de dano do arco e disparos mais rápidos."},
  rara:{vida:16,arma:.12,cadencia:0,descricao:"+16 de vida e +12% de dano do arco."},
  incomum:{vida:10,arma:.08,cadencia:0,descricao:"+10 de vida e +8% de dano do arco."},
  comum:{vida:6,arma:.05,cadencia:0,descricao:"+6 de vida e +5% de dano do arco."},
} as const;
export type TierReliquiaWilddraw=keyof typeof BONUS_RELIQUIAS_WILDDRAW;
export const ehTierReliquia=(valor:unknown):valor is TierReliquiaWilddraw=>typeof valor==="string"&&Object.prototype.hasOwnProperty.call(BONUS_RELIQUIAS_WILDDRAW,valor);
export type ReliquiaEquipadaWilddraw={id:string;nome:string;raridade:TierReliquiaWilddraw};
/** O ID salvo só seleciona um prêmio confirmado na lista da conta; não concede relíquia. */
export function reliquiaEquipadaWilddraw(premios:readonly {id:string;nome:string;raridade:string}[],id:unknown):ReliquiaEquipadaWilddraw|undefined{
 if(typeof id!=="string"||!id||!Array.isArray(premios))return;const r=premios.find(p=>p&&p.id===id);return r&&typeof r.nome==="string"&&r.nome.trim()&&ehTierReliquia(r.raridade)?{id:r.id,nome:r.nome,raridade:r.raridade}:undefined;
}

export function aplicarReliquiaWilddraw(j:JogadorLimiar,tier:TierReliquiaWilddraw){
  const {vida,arma,cadencia}=BONUS_RELIQUIAS_WILDDRAW[tier];
  j.teto+=vida;j.hp+=vida;
  j.a.arma=(j.a.arma??0)+arma;
  j.a.cadência=(j.a.cadência??0)+cadencia;
}
