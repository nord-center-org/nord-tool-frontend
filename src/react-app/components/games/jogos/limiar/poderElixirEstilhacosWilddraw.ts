import type {PecaLamina} from "./poderLaminaFendaWilddraw.ts";
/** Ao beber, o frasco se rompe em uma chuva helicoidal de lâminas. */
export const EFEITO_ELIXIR_ESTILHACOS=262144;
export function poseElixirEstilhacos(t:number,r:number):PecaLamina[]{const u=Math.min(1,Math.max(0,t/.48)),op=1-u;return [{x:0,y:0,z:.1,sx:r*(.10+.75*u),sy:r*(.10+.75*u),sz:.055*op,cor:"#ac8dbf",giro:0,forma:"aro"},...Array.from({length:9},(_,i)=>{const a=i*Math.PI*2/9+u*1.5,raio=r*(.14+.72*u),z=.1+(1.12+(i%3)*.20)*Math.max(0,1-u*1.7);return{x:Math.cos(a)*raio,y:Math.sin(a)*raio,z,sx:.31*op,sy:.065*op,sz:.075*op,cor:i%3===0?"#e3c1fd":"#c1d2e1",giro:-a,forma:"aco" as const};})];}
