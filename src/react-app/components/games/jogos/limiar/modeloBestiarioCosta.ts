import {Group} from "three";

import type {IdMobCosta} from "./bestiarioCosta.ts";
import {siri,lesma,garca} from "./mobsCostaFauna.ts";
import {afogado,moreia,tatu,ostra,cavaleiro,medusa} from "./mobsCostaGuardioes.ts";
import {quebraMar,rainha} from "./mobsCostaChefes.ts";
const MODELOS={
  "sirizinho-do-casco":siri,"lesma-de-breia":lesma,"garca-dos-destrocos":garca,
  "afogado-do-cais":afogado,"moreia-do-escovem":moreia,"tatu-dos-destrocos":tatu,
  "ostra-do-refluxo":ostra,"cavaleiro-do-lastro":cavaleiro,"medusa-das-boias":medusa,
  "caranguejo-da-mare":quebraMar,"rainha-do-naufragio":rainha,
} satisfies Record<IdMobCosta,(g:Group)=>void>;
export function montarMobCosta(id:IdMobCosta){
  const g=new Group();g.name=id;MODELOS[id](g);return g;
}
