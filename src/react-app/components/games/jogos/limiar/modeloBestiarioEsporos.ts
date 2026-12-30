import {Group} from "three";
import type {IdMobEsporos} from "./bestiarioEsporos.ts";
import {lesmaRoseta} from "./mobEsporosLesma.ts";
import {lebreCoroaRoxa} from "./mobEsporosLebre.ts";
import {miconSaia} from "./mobEsporosMicon.ts";
import {tatuCopas} from "./mobEsporosTatu.ts";
import {guardiaoOrelhas} from "./mobEsporosGuardiao.ts";
import {cervoMicelio} from "./mobEsporosCervo.ts";
import {velaEstalada} from "./mobEsporosVela.ts";
import {viuvaTramas} from "./mobEsporosViuva.ts";
import {tamborMicelio} from "./mobEsporosTambor.ts";
import {rinoAneis} from "./mobEsporosRino.ts";
import {catedralAmbulante} from "./mobEsporosCatedral.ts";
const modelos={
 "lesma-roseta":lesmaRoseta,
 "lebre-coroa-roxa":lebreCoroaRoxa,
 "micon-de-saia":miconSaia,
 "tatu-das-copas":tatuCopas,
 "guardiao-das-orelhas":guardiaoOrelhas,
 "cervo-de-micelio":cervoMicelio,
 "vela-estalada":velaEstalada,
 "viuva-das-tramas":viuvaTramas,
 "tambor-do-micelio":tamborMicelio,
 "rinoceronte-dos-aneis":rinoAneis,
 "catedral-ambulante":catedralAmbulante,
} satisfies Record<IdMobEsporos,(g:Group)=>void>;
export function montarMobEsporos(id:IdMobEsporos){const g=new Group();g.name=id;modelos[id](g);return g;}
