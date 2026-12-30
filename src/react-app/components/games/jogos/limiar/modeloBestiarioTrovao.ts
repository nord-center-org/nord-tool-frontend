import {Group} from "three";
import type {IdMobTrovao} from "./bestiarioTrovao.ts";
import {furaoDeBobina} from "./mobTrovaoFurao.ts";
import {griloPluviometro} from "./mobTrovaoGrilo.ts";
import {centelhaDaCalha} from "./mobTrovaoCentelha.ts";
import {gargulaDeCornija} from "./mobTrovaoGargula.ts";
import {corcelPararraios} from "./mobTrovaoCorcel.ts";
import {carcereiroFerrolho} from "./mobTrovaoCarcereiro.ts";
import {pipaDaTempestade} from "./mobTrovaoPipa.ts";
import {panteraDaChuva} from "./mobTrovaoPantera.ts";
import {sinoTormenta} from "./mobTrovaoSino.ts";
import {arieteDaMuralha} from "./mobTrovaoAriete.ts";
import {regenteDoPararraios} from "./mobTrovaoRegente.ts";
const modelos={
 "furao-de-bobina":furaoDeBobina,
 "grilo-pluviometro":griloPluviometro,
 "centelha-da-calha":centelhaDaCalha,
 "gargula-de-cornija":gargulaDeCornija,
 "corcel-pararraios":corcelPararraios,
 "carcereiro-ferrolho":carcereiroFerrolho,
 "pipa-da-tempestade":pipaDaTempestade,
 "pantera-da-chuva":panteraDaChuva,
 "sino-da-tormenta":sinoTormenta,
 "ariete-da-muralha":arieteDaMuralha,
 "regente-do-pararraios":regenteDoPararraios,
} satisfies Record<IdMobTrovao,(g:Group)=>void>;
export function montarMobTrovao(id:IdMobTrovao){const g=new Group();g.name=id;modelos[id](g);return g;}
