import {CARTA_LIMIAR,type Atributos,type CartaLimiar} from "./cartasLimiar.ts";
import {cartaElegivelWilddraw,type EstadoEscolhaCartaWilddraw} from "./regrasRepeticaoCartasWilddraw.ts";
const RAMOS={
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
type BasePoder=typeof RAMOS[RamoPoderWilddraw]["base"];
export type EvolucoesPoderWilddraw=Partial<Record<BasePoder,RamoPoderWilddraw>>;
type Estado=EstadoEscolhaCartaWilddraw&{evolucoesPoderV1?:EvolucoesPoderWilddraw};
const BASES=new Set<string>(Object.values(RAMOS).map(r=>r.base));
const PREFIXO="evo:";
export const nivelPoderWilddraw=(p:Estado,id:string)=>p.cartas.filter(c=>c===id).length;
function ramo(id:string):RamoPoderWilddraw|undefined{
 const k=typeof id==="string"&&id.startsWith(PREFIXO)?id.slice(PREFIXO.length):"";
 return Object.hasOwn(RAMOS,k)?k as RamoPoderWilddraw:undefined;
}
export function baseRamoPoderWilddraw(id:string){const r=ramo(id);return r?RAMOS[r].base:undefined;}
export function validarEvolucoesPoderWilddraw(x:unknown,cartas:readonly string[]):x is EvolucoesPoderWilddraw{
 if(!x||typeof x!=="object"||Array.isArray(x)||!Array.isArray(cartas))return false;
 return Object.entries(x).every(([b,r])=>typeof r==="string"&&Object.hasOwn(RAMOS,r)&&RAMOS[r as RamoPoderWilddraw].base===b&&cartas.filter(c=>c===b).length>=3);
}
/** Mostra o nível e o ramo com a arte original do mesmo poder; não acrescenta
 * cartas permanentes à coleção nem altera as habilidades únicas. */
export function cartaEvolucaoPoderWilddraw(p:Estado,id:string):CartaLimiar|undefined{
 const r=ramo(id);if(r){const f=RAMOS[r],base=CARTA_LIMIAR[f.base];return {...base,nome:f.nome+" · Nível III",texto:f.texto,efeito:{a:f.a}};}
 const c=CARTA_LIMIAR[id];if(!c||!BASES.has(id))return c;
 const n=nivelPoderWilddraw(p,id)+1;
 const titulo=p.evolucoesPoderV1?.[id as BasePoder];
 return n>1?{...c,nome:c.nome+" · Nível "+n,texto:c.texto+(titulo?" Ramo: "+(RAMOS[titulo]?.nome??"Especialização")+".":"")}:c;
}
export function idEvolucaoElegivelWilddraw(p:Estado,id:string):boolean{
 const r=ramo(id);
 if(r){const base=RAMOS[r].base;return nivelPoderWilddraw(p,base)===2&&!p.evolucoesPoderV1?.[base]&&cartaElegivelWilddraw(p,CARTA_LIMIAR[base]);}
 const c=CARTA_LIMIAR[id];if(!c||!cartaElegivelWilddraw(p,c))return false;
 if(!BASES.has(id))return true;
 const nivel=nivelPoderWilddraw(p,id);
 return nivel<5&&nivel!==2;
}
export function poolEvolucaoPoderWilddraw(p:Estado,minimo:number,maximo:number,permitida:(id:string)=>boolean=()=>true):CartaLimiar[]{
 const norm=Object.values(CARTA_LIMIAR).filter(c=>c.raro<=maximo&&permitida(c.id)&&idEvolucaoElegivelWilddraw(p,c.id));
 for(const r of Object.keys(RAMOS) as RamoPoderWilddraw[]){
  const id=PREFIXO+r,c=cartaEvolucaoPoderWilddraw(p,id)!;
  if(c.raro<=maximo&&permitida(id)&&idEvolucaoElegivelWilddraw(p,id))norm.push({...c,id});
 }
 const preferidas=norm.filter(c=>c.raro>=minimo);return preferidas.length>=3?preferidas:norm;
}
export function registrarRamoPoderWilddraw(p:Estado,id:string){
 const r=ramo(id);if(!r)return;
 (p.evolucoesPoderV1??={})[RAMOS[r].base]=r;
}
export function sanitizarEvolucaoPoderWilddraw(p:Estado,cartas:readonly string[],indice:number,permitida:(id:string)=>boolean=()=>true){
 const anterior=Number.isInteger(indice)?Math.max(0,Math.min(cartas.length-1,indice)):0,atual=cartas[anterior];
 const limpas=[...new Set(cartas.filter(c=>permitida(c)&&idEvolucaoElegivelWilddraw(p,c)))];
 const i=limpas.indexOf(atual),novo=i>=0?i:Math.max(0,Math.min(limpas.length-1,anterior));
 return {cartas:limpas,indice:novo,alterada:limpas.length!==cartas.length||novo!==indice};
}

/** Quadro público não contém atributos privados: valida identidade, nível e
 * exclusividade, sem tentar resolver novamente o sorteio do anfitrião. */
export function validarOfertaEvolucaoWilddraw(p:Estado,cartas:unknown){
 if(!Array.isArray(cartas)||cartas.length>3||new Set(cartas).size!==cartas.length||!Array.isArray(p.cartas))return false;
 return cartas.every(id=>{
  if(typeof id!=="string")return false;
  const b=baseRamoPoderWilddraw(id);
  return b?nivelPoderWilddraw(p,b)===2&&!p.evolucoesPoderV1?.[b]:Object.hasOwn(CARTA_LIMIAR,id);
 });
}
