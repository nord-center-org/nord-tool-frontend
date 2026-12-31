export const MOVIMENTOS_MOB=["Caminhada","Ataque","Morte"] as const;
export type MovimentoMob=typeof MOVIMENTOS_MOB[number]|"Voo";
