import type { MonstroLimiar } from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import type { FichaBestiario,ClasseBestiario } from "./bestiarioJardim.ts";
import { FICHAS_BESTIARIO,type BiomaBestiario } from "./catalogosBestiario.ts";

const classes:Record<MonstroLimiar["tipo"],ClasseBestiario[]>={muda:["simples"],vesper:["forte","elite","subchefe"],vigia:["distancia","suporte"],colosso:["chefe"]};
export function fichaDaPartida(bioma:BiomaBestiario,tipo:MonstroLimiar["tipo"],id:number,classe?:ClasseBestiario,variante?:number):FichaBestiario{
 const selecionados:FichaBestiario[]=classe?FICHAS_BESTIARIO[bioma].filter(f=>f.classe===classe):[];
 if(selecionados.length&&Number.isInteger(variante)&&variante!>=0)return selecionados[variante!%selecionados.length];
 const candidatos:FichaBestiario[]=FICHAS_BESTIARIO[bioma].filter(f=>classes[tipo].includes(f.classe));
 // Não usa RNG da simulação: saves, replay e visitantes de uma sala veem a mesma criatura.
 let h=Math.imul(id|0,0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);h=(h^(h>>>16))>>>0;
 return candidatos[h%candidatos.length];
}
