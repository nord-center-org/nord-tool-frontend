import {posicaoOrbitaWilddraw} from "./posicaoOrbitaWilddraw.ts";
/** Lua de Verão envolve órbitas reais com um arco de verão e mostra o impacto reforçado. */
export const PODER_LUA_VERAO=524288;
export const EFEITO_LUA_VERAO=8;
export const CORES_LUA_VERAO={ouro:"#dab875",solar:"#f1a74a",luz:"#ffe5a8"} as const;
export function poseLuaVerao(passo:number,i:number,n:number,t:number){const centro=posicaoOrbitaWilddraw(passo,i,n);return {...centro,aro:.21+.025*Math.sin(t*6+i),raios:[0,1,2,3].map(k=>({a:k*Math.PI/2+t*1.4,r:.26,tam:.055+.013*Math.sin(t*7+k)}))};}
export function impactoLuaVerao(t:number,r:number){const u=Math.min(1,Math.max(0,t/.42));return {op:1-u,raios:Array.from({length:7},(_,i)=>({a:i*Math.PI*2/7,r:r*(.28+.9*u),tam:.092*(1-u)}))};}

