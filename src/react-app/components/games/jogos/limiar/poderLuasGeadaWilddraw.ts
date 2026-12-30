import type {PecaLua} from "./poderLuasFerrugemWilddraw.ts";
export const ESTILO_GEADA=6;
export function poseLuaGeada(t:number):PecaLua[]{const a=t*1.1;return [{x:0,y:0,z:0,sx:.14,sy:.14,sz:.19,cor:"#6cc4e4",giro:a,forma:"cristal"},...Array.from({length:6},(_,i)=>{const q=a+i*Math.PI/3;return{x:Math.cos(q)*.18,y:Math.sin(q)*.18,z:.022,sx:.12,sy:.037,sz:.045,cor:i%2?"#d4f2ff":"#8bd3ec",giro:q,forma:"cristal" as const};})];}
export function impactoLuaGeada(t:number,r:number):PecaLua[]{const u=Math.min(1,t/.40),op=1-u;return Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return{x:Math.cos(a)*r*u,y:Math.sin(a)*r*u,z:.10+Math.sin(Math.PI*u)*.17,sx:.14*op,sy:.035*op,sz:.12*op,cor:"#9fdfff",giro:a,forma:"cristal" as const};});}
