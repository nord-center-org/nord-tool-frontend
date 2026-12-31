import {Group} from "three";
import type {IdMobAmbar} from "./bestiarioAmbar.ts";
import {besouro,toupeira,morcego,broca,vagao,carneiro} from "./mobsAmbarFauna.ts";
import {cuspideira,escorpiao,faroleiro} from "./mobsAmbarGuardioes.ts";
import {guincho,matriarca} from "./mobsAmbarChefes.ts";
const MODELOS={
 "besouro-da-resina":besouro,"toupeira-do-tunel":toupeira,"morcego-do-andaime":morcego,
 "broca-dos-veios":broca,"vagao-mimico":vagao,"carneiro-da-galeria":carneiro,
 "cuspideira-de-resina":cuspideira,"escorpiao-da-escoria":escorpiao,"faroleiro-do-poco":faroleiro,
 "guardiao-do-guincho":guincho,"matriarca-da-resina":matriarca,
} satisfies Record<IdMobAmbar,(g:Group)=>void>;
export function montarMobAmbar(id:IdMobAmbar){const g=new Group();g.name=id;MODELOS[id](g);return g;}
