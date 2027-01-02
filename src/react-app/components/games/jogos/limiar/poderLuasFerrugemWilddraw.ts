import {posicaoOrbitaWilddraw} from "./posicaoOrbitaWilddraw.ts";
/** Luas de Ferrugem: núcleo de carvão e crescente de bronze dentado. */
export const ESTILO_FERRUGEM=3;
export type PecaLua={x:number;y:number;z:number;sx:number;sy:number;sz:number;cor:string;giro:number;forma:"rocha"|"cristal"|"aro"};
export function centroLua(passo:number,i:number,n:number,t:number){void t;return posicaoOrbitaWilddraw(passo,i,n);}
export function ferrugem(t:number):PecaLua[]{return [{x:0,y:0,z:0,sx:.14,sy:.14,sz:.14,cor:"#522e22",giro:t,forma:"rocha"},...Array.from({length:5},(_,i)=>{const a=t*1.3+(i-2)*.57;return{x:Math.cos(a)*.16,y:Math.sin(a)*.16,z:.035,sx:.075,sy:.045,sz:.08,cor:i===2?"#fa7635":"#a66839",giro:a,forma:"cristal" as const};})];}
export function impactoFerrugem(t:number,r:number):PecaLua[]{const u=Math.min(1,t/.38),op=1-u;return Array.from({length:5},(_,i)=>{const a=i*Math.PI*2/5+u*.6;return{x:Math.cos(a)*r*u,y:Math.sin(a)*r*u,z:.07+.1*Math.sin(u*Math.PI),sx:.09*op,sy:.06*op,sz:.18*op,cor:"#ff8348",giro:a,forma:"cristal" as const};});}

