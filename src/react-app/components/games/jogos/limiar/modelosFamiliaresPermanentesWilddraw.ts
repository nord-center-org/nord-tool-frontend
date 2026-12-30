import {criarBesouroAmbarWilddraw} from "./besouroAmbarWilddraw.ts";
import {criarRaiaMareWilddraw} from "./raiaMareWilddraw.ts";
import {criarSapoSinosWilddraw} from "./sapoSinosWilddraw.ts";
import {criarGatoPenumbraWilddraw} from "./gatoPenumbraWilddraw.ts";
import {criarCorujaGeadaWilddraw} from "./corujaGeadaWilddraw.ts";
import {criarRaposaMusgoWilddraw} from "./raposaMusgoWilddraw.ts";
export const FAMILIARES_PERMANENTES_VISUAIS=["familiar-raposa-musgo","familiar-coruja-geada","familiar-gato-penumbra","familiar-sapo-sinos","familiar-raia-mare","familiar-besouro-ambar"] as const;
export type IdVisualFamiliarPermanente=typeof FAMILIARES_PERMANENTES_VISUAIS[number];
export function idVisualFamiliarPermanente(id:unknown):IdVisualFamiliarPermanente|undefined{return FAMILIARES_PERMANENTES_VISUAIS.find(k=>k===id);}
export function criarModeloFamiliarPermanenteWilddraw(id:unknown,equipamento?:string){
 const tipo=idVisualFamiliarPermanente(id);if(!tipo)return undefined;const gear=equipamento===tipo.replace("familiar-","equip-");
 switch(tipo){
 case "familiar-raposa-musgo":return criarRaposaMusgoWilddraw(gear);
 case "familiar-coruja-geada":return criarCorujaGeadaWilddraw(gear);
 case "familiar-gato-penumbra":return criarGatoPenumbraWilddraw(gear);
 case "familiar-sapo-sinos":return criarSapoSinosWilddraw(gear);
 case "familiar-raia-mare":return criarRaiaMareWilddraw(gear);
 case "familiar-besouro-ambar":return criarBesouroAmbarWilddraw(gear);
 default:return undefined;
 }
}
