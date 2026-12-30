import type { Atributos } from "./cartasLimiar.ts";
export const RAMOS={
 "rocha-forja":{base:"rocha",nome:"Forja do Titã",texto:"+16% de potência e +8% de vida máxima.",a:{"força":.16,vida:.08}},
 "rocha-caca":{base:"rocha",nome:"Fio de Caçador",texto:"+11% de potência e +13% de dano contra colossos.",a:{"força":.11,chefe:.13}},
 "pulso-corrente":{base:"pulso",nome:"Corrente de Folhas",texto:"+24% de cadência.",a:{"cadência":.24}},
 "pulso-precisao":{base:"pulso",nome:"Pulso Preciso",texto:"+12% de cadência e +12% de crítico.",a:{"cadência":.12,"crítico":.12}},
 "rompe-forjado":{base:"rompe",nome:"Quartzo Forjado",texto:"Atravessa mais duas criaturas; +8% de potência.",a:{perfurar:2,"força":.08}},
 "rompe-distante":{base:"rompe",nome:"Quartzo Distante",texto:"Atravessa mais uma criatura; projéteis distantes ganham força.",a:{perfurar:1,longe:.18}},
 "reflete-vigor":{base:"reflete",nome:"Fio Vigoroso",texto:"Mais um ricochete; +6% de potência.",a:{ricochete:1,"força":.06}},
 "reflete-proximo":{base:"reflete",nome:"Fio Cercante",texto:"Mais um ricochete; +18% de potência a curta distância.",a:{ricochete:1,perto:.18}},
} as const satisfies Record<string,{base:string;nome:string;texto:string;a:Atributos}>;
export type RamoPoderWilddraw=keyof typeof RAMOS;
export type BasePoder=typeof RAMOS[RamoPoderWilddraw]["base"];
export type EvolucoesPoderWilddraw=Partial<Record<BasePoder,RamoPoderWilddraw>>;
