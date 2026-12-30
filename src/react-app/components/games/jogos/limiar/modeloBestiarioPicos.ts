import {Group} from "three";
import type {IdMobPicos} from "./bestiarioPicos.ts";
import {pica,pula,peixe,ibex,tatuPrisma} from "./mobsPicosFauna.ts";
import {aranha,espelhos,grifo,costureira} from "./mobsPicosAltura.ts";
import {ponte,senhor} from "./mobsPicosChefes.ts";
const MODELOS={
 "pica-vidro":pica,"pula-estilhacos":pula,"peixe-de-ar":peixe,"ibex-da-quebra":ibex,"tatu-do-prisma":tatuPrisma,
 "aranha-das-falhas":aranha,"tres-espelhos":espelhos,"grifo-do-espigao":grifo,"costureira-do-veu":costureira,"ponte-viva":ponte,"senhor-dos-espigoes":senhor,
} satisfies Record<IdMobPicos,(g:Group)=>void>;
export function montarMobPicos(id:IdMobPicos){const g=new Group();g.name=id;MODELOS[id](g);return g;}
