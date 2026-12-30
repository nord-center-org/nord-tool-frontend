import type {EstadoLimiar} from "./limiar.ts";
import {ehBiomaWilddraw} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {validarDificuldadeCapituloWilddraw,type DificuldadeCapituloWilddraw} from "./dificuldadeCapituloWilddraw.ts";
const inteiro=(n:unknown,min:number,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=min&&n<=max;
export type ReinicioCapituloWilddraw={raiz:number;capitulo:number;bioma:EstadoLimiar["bioma"];campoNovo?:true;qualidadeCampoV2?:true;objetivosBiomaV1?:true;ondasTaticasV1?:true;arcoNarrativoV1?:true;barreiras?:EstadoLimiar["barreiras"];referencia?:DificuldadeCapituloWilddraw};
/** O motor pode ter avançado desde a montagem inicial ou restaurado um save mais adiante.
 * Ao cair, use a identidade do capítulo efetivo (não a inicial da moldura). */
export function rotaReinicioCapituloWilddraw(e:EstadoLimiar|null):ReinicioCapituloWilddraw|undefined{
 if(!e||e.modo!=="expedicao"||!e.combateV3||e.tituloEvento||e.fase!=="fim"||!inteiro(e.sementeTerreno,0,0xffffffff)||!inteiro(e.andar,1)||!ehBiomaWilddraw(e.bioma))return;
 const d=e.dificuldadeCapituloV1;
 const barreiras=Array.isArray(e.barreiras)&&e.barreiras.length<=12&&e.barreiras.every(b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&Number.isFinite(b.r)&&b.x>=0&&b.x<=28&&b.y>=0&&b.y<=18&&b.r>0&&b.r<=4&&["pedra","lago"].includes(b.tipo))?e.barreiras.map(b=>({...b})):undefined;
 return {raiz:e.sementeTerreno,capitulo:e.andar,bioma:e.bioma,campoNovo:e.campoWilddraw?true:undefined,qualidadeCampoV2:e.qualidadeCampoV2,...(e.objetivosBiomaV1?{objetivosBiomaV1:true as const}:{}),...(e.ondasTaticasV1?{ondasTaticasV1:true as const}:{}),...(e.arcoNarrativoV1?{arcoNarrativoV1:true as const}:{}),barreiras,referencia:d&&!d.desafio&&validarDificuldadeCapituloWilddraw(d,e.sementeTerreno,e.andar)?{...d}:undefined};
}
