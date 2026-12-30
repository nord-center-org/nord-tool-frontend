import type { ClasseBestiario } from "./bestiarioJardim.ts";
import { BIOMAS_BESTIARIO,FICHAS_BESTIARIO,type BiomaBestiario } from "./catalogosBestiario.ts";
export type FiltroBestiario=ClasseBestiario|"todos";
const CARTAS=BIOMAS_BESTIARIO.flatMap(bioma=>FICHAS_BESTIARIO[bioma.id].map(f=>({bioma,f})));
export function cartasBestiario(tipo:FiltroBestiario){
  return tipo==="todos"?CARTAS:CARTAS.filter(({f})=>f.classe===tipo);
}
export function criaturasDoBioma(bioma:BiomaBestiario,tipo:FiltroBestiario){
  return cartasBestiario(tipo).filter(c=>c.bioma.id===bioma).map(c=>c.f);
}
export function navegarBestiario(bioma:BiomaBestiario,id:string,tipo:FiltroBestiario,delta:number){
  const cartas=cartasBestiario(tipo);
  const i=cartas.findIndex(c=>c.bioma.id===bioma&&c.f.id===id);
  return cartas[(i+delta+cartas.length)%cartas.length];
}