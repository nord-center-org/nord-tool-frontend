import {ESTILO_SALVIA} from "./poderLuasSalviaWilddraw.ts";
import {ESTILO_GEADA} from "./poderLuasGeadaWilddraw.ts";
import {ESTILO_JACARANDA} from "./poderLuasJacarandaWilddraw.ts";
import {ESTILO_AMBAR} from "./poderLuasAmbarWilddraw.ts";
import {ESTILO_FERRUGEM} from "./poderLuasFerrugemWilddraw.ts";
import {CARTA_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
/** Identifica a origem visual de cada órbita na ordem real das cartas.
 * Códigos são públicos, não revelam as demais cartas. Novos estilos usam
 * números independentes, não um bit por poder. */
export const ESTILO_ORBITA_PRISMA=1;
export const ESTILO_QUATRO_LUAS=2;
const ESTILOS:Readonly<Record<string,number>>={orbprisma:ESTILO_ORBITA_PRISMA,orbconst:ESTILO_QUATRO_LUAS,obrasa:ESTILO_FERRUGEM,ocura:ESTILO_SALVIA,ogelo:ESTILO_GEADA,oveneno:ESTILO_JACARANDA,oraio:ESTILO_AMBAR};
export function estilosOrbitasWilddraw(cartas:readonly string[],limite:number){
 if(!limite||!cartas.some(id=>ESTILOS[id]))return undefined;
 const estilos:number[]=[];for(const id of cartas){const e=CARTA_LIMIAR[id]?.efeito;if(!e)continue;const n=e.órbita&&estilos.length<12?2:0;for(let i=0;i<n&&estilos.length<limite;i++)estilos.push(ESTILOS[id]??0);for(let i=0;i<(e.a?.lua??0)&&estilos.length<12&&estilos.length<limite;i++)estilos.push(ESTILOS[id]??0);}
 return estilos.some(Boolean)?estilos:undefined;
}
