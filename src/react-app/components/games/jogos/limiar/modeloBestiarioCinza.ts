import {Group} from "three";
import type {IdMobCinza} from "./bestiarioCinza.ts";
import {raposa,lagarto,pipa,javali,dromedario,verme} from "./mobsCinzaFauna.ts";
import {incensario,guarda,mariposa,moinho,torre} from "./mobsCinzaErrantes.ts";
const MODELOS={
 "raposa-das-dunas":raposa,"lagarto-de-carvao":lagarto,"pipa-de-fuligem":pipa,"javali-do-rescaldo":javali,
 "dromedario-da-poeira":dromedario,"verme-do-poente":verme,"incensario-errante":incensario,
 "guarda-da-torre-caida":guarda,"mariposa-do-rescaldo":mariposa,"moinho-da-fuligem":moinho,"torre-que-devora":torre,
} satisfies Record<IdMobCinza,(g:Group)=>void>;
export function montarMobCinza(id:IdMobCinza){const g=new Group();g.name=id;MODELOS[id](g);return g;}
