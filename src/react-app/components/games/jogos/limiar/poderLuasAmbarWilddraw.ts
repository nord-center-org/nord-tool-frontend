import type {PecaLua} from "./poderLuasFerrugemWilddraw.ts";
export const ESTILO_AMBAR=4;
export function poseLuaAmbar(t:number):PecaLua[]{const a=t*2.7;return [{x:0,y:0,z:0,sx:.105,sy:.105,sz:.27,cor:"#ffbd3c",giro:a,forma:"cristal"},...Array.from({length:3},(_,i)=>{const q=a+i*Math.PI*2/3;return{x:Math.cos(q)*.135,y:Math.sin(q)*.135,z:0,sx:.045,sy:.055,sz:.22,cor:"#9a6428",giro:q,forma:"cristal" as const};})];}
export function impactoLuaAmbar(t:number,r:number):PecaLua[]{const u=Math.min(1,t/.34),op=1-u;return Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return{x:Math.cos(a)*r*u,y:Math.sin(a)*r*u,z:.12,sx:.05*op,sy:.045*op,sz:.19*op,cor:"#ffda5a",giro:a,forma:"cristal" as const};});}
