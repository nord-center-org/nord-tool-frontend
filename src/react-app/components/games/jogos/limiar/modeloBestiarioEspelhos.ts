import {Group} from "three";
import type {IdMobEspelhos} from "./bestiarioEspelhos.ts";
import {dobraDeBaile} from "./mobEspelhosTraje.ts";
import {mariposaDeAzougue} from "./mobEspelhosMariposa.ts";
import {dedalDeCorda} from "./mobEspelhosDedal.ts";
import {galgoDaGaleria} from "./mobEspelhosGalgo.ts";
import {carunchoDoAparador} from "./mobEspelhosBesouro.ts";
import {cariatideDoBalco} from "./mobEspelhosCariatide.ts";
import {lanternaDePrismas} from "./mobEspelhosLanterna.ts";
import {cisneDoCamarote} from "./mobEspelhosCisne.ts";
import {realejoDosCamarins} from "./mobEspelhosRealejo.ts";
import {duploDaMeiaNoite} from "./mobEspelhosDuplo.ts";
import {majestadeDoTrumeau} from "./mobEspelhosMajestade.ts";
const modelos={
 "dobra-de-baile":dobraDeBaile,
 "mariposa-de-azougue":mariposaDeAzougue,
 "dedal-de-corda":dedalDeCorda,
 "galgo-da-galeria":galgoDaGaleria,
 "caruncho-do-aparador":carunchoDoAparador,
 "cariatide-do-balco":cariatideDoBalco,
 "lanterna-de-prismas":lanternaDePrismas,
 "cisne-do-camarote":cisneDoCamarote,
 "realejo-dos-camarins":realejoDosCamarins,
 "duplo-da-meia-noite":duploDaMeiaNoite,
 "majestade-do-trumeau":majestadeDoTrumeau,
} satisfies Record<IdMobEspelhos,(g:Group)=>void>;
export function montarMobEspelhos(id:IdMobEspelhos){const g=new Group();g.name=id;modelos[id](g);return g;}
