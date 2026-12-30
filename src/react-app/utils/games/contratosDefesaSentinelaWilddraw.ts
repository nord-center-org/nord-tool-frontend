import type { Ponto } from "./tiposLimiarBaseWilddraw.ts";
export type EventoDefesaSentinelaWilddraw="regular"|"ventos"|"arietes"|"reparo"|"reforcos";
export type MelhoriaDefesaSentinelaWilddraw="inicial"|"reparos"|"muralha"|"fortificacao";
export type DefesaSentinelaWilddraw=Ponto&{
 integridade:number;max:number;escudo:number;onda:number;evento:EventoDefesaSentinelaWilddraw;melhoria:MelhoriaDefesaSentinelaWilddraw;
 ultimoDano:number;sinalDano:number;
};
