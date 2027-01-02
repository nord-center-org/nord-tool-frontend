import {Group} from "three";
import type {IdMobBosque} from "./bestiarioBosque.ts";
import {gecoDoForro} from "./mobBosqueGeco.ts";
import {sementePeregrina} from "./mobBosqueSemente.ts";
import {morcegoDeMusgo} from "./mobBosqueMorcego.ts";
import {bisaoRaizSuspensa} from "./mobBosqueBisao.ts";
import {entDeCabecaBaixa} from "./mobBosqueEnt.ts";
import {escorpiaoCipo} from "./mobBosqueEscorpiao.ts";
import {florBumerangue} from "./mobBosqueFlor.ts";
import {garcaGalho} from "./mobBosqueGarca.ts";
import {caracolDeBruma} from "./mobBosqueCaracol.ts";
import {macacoDosPendoes} from "./mobBosqueMacaco.ts";
import {anciaDaLaje} from "./mobBosqueAncia.ts";
const modelos={
 "geco-do-forro":gecoDoForro,
 "semente-peregrina":sementePeregrina,
 "morcego-de-musgo":morcegoDeMusgo,
 "bisao-raiz-suspensa":bisaoRaizSuspensa,
 "ent-cabeca-baixa":entDeCabecaBaixa,
 "escorpiao-de-cipo":escorpiaoCipo,
 "flor-bumerangue":florBumerangue,
 "garca-de-galho":garcaGalho,
 "caracol-de-bruma":caracolDeBruma,
 "macaco-dos-pendoes":macacoDosPendoes,
 "ancia-da-laje":anciaDaLaje,
} satisfies Record<IdMobBosque,(g:Group)=>void>;
export function montarMobBosque(id:IdMobBosque){const g=new Group();g.name=id;modelos[id](g);return g;}
