import {Group} from "three";
import type {IdMobCratera} from "./bestiarioCratera.ts";
import {caracolDaEscoria} from "./mobCrateraCaracol.ts";
import {lagartixaDeCinabrio} from "./mobCrateraLagartixa.ts";
import {mariposaDaPomes} from "./mobCrateraMariposa.ts";
import {bodeDaFumarola} from "./mobCrateraBode.ts";
import {tatuDeObsidiana} from "./mobCrateraTatu.ts";
import {gargulaDaChamine} from "./mobCrateraGargula.ts";
import {idoloDeEscoria} from "./mobCrateraIdolo.ts";
import {fenixDeBasalto} from "./mobCrateraFenix.ts";
import {jardineiroDeEnxofre} from "./mobCrateraJardineiro.ts";
import {crocodiloDaCaldeira} from "./mobCrateraCrocodilo.ts";
import {anciaoDaCratera} from "./mobCrateraAnciao.ts";
const modelos={
 "caracol-da-escoria":caracolDaEscoria,
 "lagartixa-de-cinabrio":lagartixaDeCinabrio,
 "mariposa-da-pedra-pomes":mariposaDaPomes,
 "bode-da-fumarola":bodeDaFumarola,
 "tatuzao-de-obsidiana":tatuDeObsidiana,
 "gargula-da-chamine":gargulaDaChamine,
 "idolo-de-escoria":idoloDeEscoria,
 "fenix-de-basalto":fenixDeBasalto,
 "jardineiro-de-enxofre":jardineiroDeEnxofre,
 "crocodilo-da-caldeira":crocodiloDaCaldeira,
 "anciao-da-cratera":anciaoDaCratera,
} satisfies Record<IdMobCratera,(g:Group)=>void>;
export function montarMobCratera(id:IdMobCratera){const g=new Group();g.name=id;modelos[id](g);return g;}
