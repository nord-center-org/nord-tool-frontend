import {Group} from "three";
import type {IdMobPomar} from "./bestiarioPomar.ts";
import {piscoDaFigueira} from "./mobPomarPisco.ts";
import {arganazDaAvela} from "./mobPomarArganaz.ts";
import {tritaoDaAcequia} from "./mobPomarSalamandra.ts";
import {javaliDoMarmeleiro} from "./mobPomarJavali.ts";
import {pereiraDaEspaldeira} from "./mobPomarPereira.ts";
import {caranguejoDaEclusa} from "./mobPomarEclusa.ts";
import {campanulaDaBruma} from "./mobPomarCampanula.ts";
import {serpeDoAqueduto} from "./mobPomarSerpe.ts";
import {abelhaDaFlorada} from "./mobPomarAbelha.ts";
import {guardiaoDaPrensa} from "./mobPomarPrensa.ts";
import {cervoDaCascata} from "./mobPomarCervo.ts";
const modelos={
 "pisco-da-figueira":piscoDaFigueira,
 "arganaz-da-avela":arganazDaAvela,
 "tritao-da-acequia":tritaoDaAcequia,
 "javali-do-marmeleiro":javaliDoMarmeleiro,
 "pereira-da-espaldeira":pereiraDaEspaldeira,
 "caranguejo-da-eclusa":caranguejoDaEclusa,
 "campanula-da-bruma":campanulaDaBruma,
 "serpe-do-aqueduto":serpeDoAqueduto,
 "abelha-da-florada":abelhaDaFlorada,
 "guardiao-da-prensa":guardiaoDaPrensa,
 "cervo-da-cascata":cervoDaCascata,
} satisfies Record<IdMobPomar,(g:Group)=>void>;
export function montarMobPomar(id:IdMobPomar){const g=new Group();g.name=id;modelos[id](g);return g;}
