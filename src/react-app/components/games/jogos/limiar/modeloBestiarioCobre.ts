import {Group} from "three";
import type {IdMobCobre} from "./bestiarioCobre.ts";
import {burro} from "./mobsCobreBurro.ts";
import {guindaste} from "./mobsCobreGuindaste.ts";
import {tita} from "./mobsCobreTita.ts";
import {cabra} from "./mobsCobreCabra.ts";
import {percevejo} from "./mobsCobrePercevejo.ts";
import {andorinha} from "./mobsCobreAndorinha.ts";
import {espinho} from "./mobsCobreEspinho.ts";
import {lagartoLaje} from "./mobsCobreLagarto.ts";
import {vespa} from "./mobsCobreVespa.ts";
import {condor} from "./mobsCobreCondor.ts";
import {pastora} from "./mobsCobrePastora.ts";
const MODELOS={
 "cabra-da-beirada":cabra,"percevejo-azinhavre":percevejo,"andorinha-de-corda":andorinha,
 "porco-espinho-de-patina":espinho,"lagarto-da-laje":lagartoLaje,"burro-do-montacargas":burro,
 "vespa-do-cabo":vespa,"condor-da-cornija":condor,"pastora-do-contrapeso":pastora,
 "aranha-do-guindaste":guindaste,"tita-do-elevador":tita,
} satisfies Record<IdMobCobre,(g:Group)=>void>;
export function montarMobCobre(id:IdMobCobre){const g=new Group();g.name=id;MODELOS[id](g);return g;}
