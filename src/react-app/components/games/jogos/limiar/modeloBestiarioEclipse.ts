import { Group } from "three";
import type { IdMobEclipse } from "./bestiarioEclipse.ts";

import { bufalo,chacal,escorpiao,pavio } from "./mobsEclipseBichos.ts";
import { astronomo,corvo,juiz,sarcofago,urna } from "./mobsEclipseGuardioes.ts";
import { esfinge,rei } from "./mobsEclipseChefes.ts";

export function montarMobEclipse(id:IdMobEclipse){
  const g=new Group();g.name=id;if(id==="pavio")pavio(g);else if(id==="escorpiao-meridiano")escorpiao(g);else if(id==="chacal")chacal(g);else if(id==="sarcofago")sarcofago(g);else if(id==="bufalo-eclipse")bufalo(g);else if(id==="tentaculo-urna")urna(g);else if(id==="corvo-astrolabio")corvo(g);else if(id==="juiz-crepusculo")juiz(g);else if(id==="astronomo-oculto")astronomo(g);else if(id==="esfinge-partida")esfinge(g);else rei(g);return g;
}
