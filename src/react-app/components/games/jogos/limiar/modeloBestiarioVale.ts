import {Group} from "three";
import type {IdMobVale} from "./bestiarioVale.ts";
import {centopeiaDeOssiculos} from "./mobValeCentopeia.ts";
import {jerboaDoLeitoSeco} from "./mobValeJerboa.ts";
import {morcegoDeEscapula} from "./mobValeMorcego.ts";
import {hienaDosEstratos} from "./mobValeHiena.ts";
import {golemDaCaixaToracica} from "./mobValeGolem.ts";
import {quelonioDaLaje} from "./mobValeQuelonio.ts";
import {mascaraDaVazante} from "./mobValeMascara.ts";
import {ursoDoEstrato} from "./mobValeUrso.ts";
import {abutreDosOssarios} from "./mobValeAbutre.ts";
import {raptorDaFalha} from "./mobValeRaptor.ts";
import {colossoDoLeitoAntigo} from "./mobValeColosso.ts";
const modelos={
 "centopeia-de-ossiculos":centopeiaDeOssiculos,
 "jerboa-do-leito-seco":jerboaDoLeitoSeco,
 "morcego-de-escapula":morcegoDeEscapula,
 "hiena-dos-estratos":hienaDosEstratos,
 "golem-da-caixa-toracica":golemDaCaixaToracica,
 "quelonio-da-laje":quelonioDaLaje,
 "mascara-da-vazante":mascaraDaVazante,
 "urso-do-estrato":ursoDoEstrato,
 "abutre-dos-ossarios":abutreDosOssarios,
 "raptor-da-falha":raptorDaFalha,
 "colosso-do-leito-antigo":colossoDoLeitoAntigo,
} satisfies Record<IdMobVale,(g:Group)=>void>;
export function montarMobVale(id:IdMobVale){const g=new Group();g.name=id;modelos[id](g);return g;}
