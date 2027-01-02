import { Group } from "three";
import type { IdMobGeada } from "./bestiarioGeada.ts";
import { aranhaEstufa,caranguejoTanque,lebreNeve,ursoBruma } from "./mobsGeadaFauna.ts";
import { salamandraGeada } from "./modeloSalamandraWilddraw.ts";
import { jardineiroEstufa,lanceiroPista,olhoBruma,sinoOrvalho } from "./mobsGeadaEstufa.ts";
import { dracoInverno } from "./mobsGeadaChefes.ts";
import { montarSerpe } from "./modeloSerpeWilddraw.ts";

const MODELOS={
  "aranha-estufa":aranhaEstufa,"lebre-neve":lebreNeve,"salamandra-geada":salamandraGeada,
  "urso-bruma":ursoBruma,"caranguejo-tanque":caranguejoTanque,"jardineiro-estufa":jardineiroEstufa,
  "olho-bruma":olhoBruma,"lanceiro-pista":lanceiroPista,"sino-orvalho":sinoOrvalho,
  "serpe-encanada":montarSerpe,"draco-inverno":dracoInverno,
} satisfies Record<IdMobGeada,(g:Group)=>void>;

export function montarMobGeada(id:IdMobGeada){
  const g=new Group();g.name=id;MODELOS[id](g);return g;
}
