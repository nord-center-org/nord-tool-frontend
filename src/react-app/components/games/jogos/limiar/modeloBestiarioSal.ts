import {Group} from "three";
import type {IdMobSal} from "./bestiarioSal.ts";
import {lagartixa,lebre,ninho,bisao,centopeia} from "./mobsSalFauna.ts";
import {quebrador,trombeta,abutre,tecela} from "./mobsSalGuardioes.ts";
import {obelisco,senhora} from "./mobsSalChefes.ts";
const MODELOS={
 "lagartixa-da-crosta":lagartixa,"lebre-de-giz":lebre,"ninho-do-assobio":ninho,"bisao-das-camadas":bisao,"centopeia-do-salar":centopeia,
 "quebrador-de-costra":quebrador,"trombeta-salina":trombeta,"abutre-dos-paredoes":abutre,"tecelan-dos-ventos":tecela,
 "obelisco-peregrino":obelisco,"senhora-das-fendas":senhora,
} satisfies Record<IdMobSal,(g:Group)=>void>;
export function montarMobSal(id:IdMobSal){const g=new Group();g.name=id;MODELOS[id](g);return g;}
