import {baseRamoPoderWilddraw} from "./evolucaoPoderWilddraw.ts";

/** Active slots are distinct families of actual attacks, summons or fields, not
 * individual cards. Stat bonuses, elemental upgrades and upgrades of a family
 * do not consume another slot. The equipment special is a separate slot. */
export const LIMITE_FAMILIAS_ATIVAS_WILDDRAW=6;
const ATIVOS={
  disparos:["espelho","meridiano","leque","eclipse","frente","cometa","ramo","tras"],
  area:["erosao","silencio"],
  meteoros:["constelacao","tresceu","quedaabate"],
  laminas:["espectro","triagem","dança","lacerto","lpoção","labate","lferido"],
  orbitas:["trama","orbprisma","orbconst","obrasa","oraio","oveneno","ogelo","ocura"],
  familiares:["regente","faroleiro","peteco","pbrasa","praio","pveneno","pgelo"],
  elementos:["brasa","raio","veneno","gelo","solalto","tormenta","fungo","inverno"],
  trilha:["trilha"],
  vento:["ventania"],
  elixires:["tbrasa","traio","tveneno","tgelo"],
} as const;
export type FamiliaAtivaWilddraw=keyof typeof ATIVOS;
export const NOMES_FAMILIAS_ATIVAS_WILDDRAW:Readonly<Record<FamiliaAtivaWilddraw,string>>={disparos:"Disparos",area:"Aura",meteoros:"Meteoros",laminas:"Lâminas",orbitas:"Luas",familiares:"Familiares",elementos:"Infusões",trilha:"Trilha",vento:"Vendaval",elixires:"Elixires"};
const PASSIVOS=["quartzo","trindade","raizfund","umbral","bigorna","titã","vinculo","janela","olho","fratura","colibri","mare","retorno","coro","chuva","escrita","têmpera","duplo","acordo","sequência","coleciona","imóvel","colado","asa","veloz","brisa","rompe","reflete","limpa","dado","nutre","fonte","recipiente","refúgio","frascos","pomos","raçafam","luaalta","golpebaixo","rocha","pulso","seda","sangue","orvalho","fechadura","sentinela","longa","frascofuria","quina","respira","recolhe"] as const;
export const CLASSIFICACAO_PODERES_WILDDRAW:Readonly<Record<string,FamiliaAtivaWilddraw|"passivo">>=Object.freeze(Object.fromEntries([...Object.entries(ATIVOS).flatMap(([f,ids])=>ids.map(id=>[id,f as FamiliaAtivaWilddraw])),...PASSIVOS.map(id=>[id,"passivo" as const])]));
export function classePoderWilddraw(id:string){const base=baseRamoPoderWilddraw(id)??id;return Object.hasOwn(CLASSIFICACAO_PODERES_WILDDRAW,base)?CLASSIFICACAO_PODERES_WILDDRAW[base]:undefined;}
export function familiasAtivasWilddraw(cartas:readonly string[]){const f=new Set<FamiliaAtivaWilddraw>();for(const id of cartas){const classe=classePoderWilddraw(id);if(classe&&classe!=="passivo")f.add(classe);}return [...f];}
export function permitePoderNoLimiteWilddraw(cartas:readonly string[],id:string){const classe=classePoderWilddraw(id);if(!classe)return false;if(classe==="passivo")return true;const f=familiasAtivasWilddraw(cartas);return f.includes(classe)||f.length<LIMITE_FAMILIAS_ATIVAS_WILDDRAW;}
