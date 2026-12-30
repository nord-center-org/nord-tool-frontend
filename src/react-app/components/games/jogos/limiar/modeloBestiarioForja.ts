import {Group} from "three";
import type {IdMobForja} from "./bestiarioForja.ts";
import {baiacu,lapa,enguia,mergulhador,pelicano,jacare} from "./mobsForjaFauna.ts";
import {arraia,vigia,vagalume} from "./mobsForjaAlas.ts";
import {sapo,hidra} from "./mobsForjaChefes.ts";
const MODELOS={
 "baiacu-de-gaxeta":baiacu,"lapa-do-registro":lapa,"enguia-de-filamento":enguia,
 "mergulhador-de-escoria":mergulhador,"pelicano-do-fole":pelicano,"jacare-das-comportas":jacare,
 "arraia-dos-esguichos":arraia,"vigia-da-pressao":vigia,"vaga-lume-de-caldeira":vagalume,"sapo-dos-pistoes":sapo,"hidra-da-caldeira":hidra,
} satisfies Record<IdMobForja,(g:Group)=>void>;
export function montarMobForja(id:IdMobForja){const g=new Group();g.name=id;MODELOS[id](g);return g;}
