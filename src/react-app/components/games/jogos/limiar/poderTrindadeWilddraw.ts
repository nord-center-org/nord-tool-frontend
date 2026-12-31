import {PODER_IMPETO} from "./poderImpetoWilddraw.ts";
import {PODER_PULSO_DEFESA} from "./poderPulsoDefesaWilddraw.ts";
import {PODER_CALCADO_MUSGO} from "./poderCalcadoMusgoWilddraw.ts";
import {PODER_RITMO_FOLHA} from "./poderRitmoFolhaWilddraw.ts";
import {PODER_FRAGMENTO_FORCA} from "./poderFragmentoForcaWilddraw.ts";
import {PODER_SUSPIRO} from "./poderSuspiroWilddraw.ts";
import {PODER_LUA_VERAO} from "./poderLuaVeraoWilddraw.ts";
import {PODER_FORTUNA} from "./poderFortunaWilddraw.ts";
import {PODER_BRISA} from "./poderBrisaWilddraw.ts";
import {PODER_QUIETUDE} from "./poderQuietudeWilddraw.ts";
import {PODER_AMBAR} from "./poderAmbarWilddraw.ts";
import {PODER_CACADA} from "./poderCacadaWilddraw.ts";
import {PODER_ACORDO} from "./poderAcordoWilddraw.ts";
import {PODER_CORO} from "./poderCoroWilddraw.ts";
import {PODER_RETORNO} from "./poderRetornoWilddraw.ts";
import {PODER_SILENCIO} from "./poderSilencioWilddraw.ts";
import {PODER_MARE} from "./poderMareWilddraw.ts";
import {PODER_COLIBRI} from "./poderColibriWilddraw.ts";
import {PODER_JANELA} from "./poderJanelaWilddraw.ts";
import {PODER_VINCULO} from "./poderVinculoWilddraw.ts";
import {PODER_FOLEGO_PEDRA} from "./poderFolegoPedraWilddraw.ts";
import {PODER_TRAMA} from "./poderTramaWilddraw.ts";
import {PODER_UMBRAL} from "./poderUmbralWilddraw.ts";
import {PODER_RAIZ_ANCESTRAL} from "./poderRaizAncestralWilddraw.ts";
import {PODER_EROSAO} from "./poderErosaoWilddraw.ts";
/** Três Fôlegos: vigor, potência e cadência são três runas que respiram
 * separadamente. A runa de disparo responde à execução real do ataque. */
export const PODER_TRINDADE=1;
export function visualPassivoWilddraw(cartas:readonly string[]){return (cartas.includes("trindade")?PODER_TRINDADE:0)|(cartas.includes("erosao")?PODER_EROSAO:0)|(cartas.includes("raizfund")?PODER_RAIZ_ANCESTRAL:0)|(cartas.includes("umbral")?PODER_UMBRAL:0)|(cartas.includes("trama")?PODER_TRAMA:0)|(cartas.includes("titã")?PODER_FOLEGO_PEDRA:0)|(cartas.includes("vinculo")?PODER_VINCULO:0)|(cartas.includes("janela")?PODER_JANELA:0)|(cartas.includes("colibri")?PODER_COLIBRI:0)|(cartas.includes("mare")?PODER_MARE:0)|(cartas.includes("silencio")?PODER_SILENCIO:0)|(cartas.includes("retorno")?PODER_RETORNO:0)|(cartas.includes("coro")?PODER_CORO:0)|(cartas.includes("acordo")?PODER_ACORDO:0)|(cartas.includes("sequência")?PODER_CACADA:0)|(cartas.includes("coleciona")?PODER_AMBAR:0)|(cartas.includes("imóvel")?PODER_QUIETUDE:0)|(cartas.includes("brisa")?PODER_BRISA:0)|(cartas.includes("dado")?PODER_FORTUNA:0)|(cartas.includes("luaalta")?PODER_LUA_VERAO:0)|(cartas.includes("golpebaixo")?PODER_SUSPIRO:0)|(cartas.includes("rocha")?PODER_FRAGMENTO_FORCA:0)|(cartas.includes("pulso")?PODER_RITMO_FOLHA:0)|(cartas.includes("seda")?PODER_CALCADO_MUSGO:0)|(cartas.includes("fechadura")?PODER_PULSO_DEFESA:0)|(cartas.includes("frascofuria")?PODER_IMPETO:0);}
export function poseTrindade(t:number,estalo:number,hp:number,teto:number){
 const vida=Math.max(0,Math.min(1,hp/Math.max(1,teto)));
 return [{cor:"#4ae58a",a:t*.95,altura:.18+.07*Math.sin(t*3),size:.115+.04*vida,forma:"folha"},
 {cor:"#f5b249",a:t*.95+Math.PI*2/3,altura:.19+.06*Math.sin(t*3+2),size:.135+.055*estalo,forma:"lança"},
 {cor:"#41bdf4",a:t*.95+Math.PI*4/3,altura:.19+.06*Math.sin(t*3+4),size:.115+.06*estalo,forma:"halo"}] as const;
}
