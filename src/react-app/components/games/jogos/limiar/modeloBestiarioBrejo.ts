import { Group } from "three";
import type { IdMobBrejo } from "./bestiarioBrejo.ts";
import { cagado,garca,jacare,sanguessuga,sapo } from "./mobsBrejoFauna.ts";
import { badalo,barqueiro,boia,mosca } from "./mobsBrejoGuardioes.ts";
import { campanario,hidra } from "./mobsBrejoChefes.ts";
const MODELOS={
 "sanguessuga":sanguessuga,"sapo-taboa":sapo,"garca-lodo":garca,"jacare-tronco":jacare,"cagado-balsa":cagado,"badalo-quebrado":badalo,
 "mosca-lamparina":mosca,"barqueiro-brejo":barqueiro,"sineira-boia":boia,"hidra-juncos":hidra,"campanario-andante":campanario,
} satisfies Record<IdMobBrejo,(g:Group)=>void>;
export function montarMobBrejo(id:IdMobBrejo){const g=new Group();g.name=id;MODELOS[id](g);return g;}
