export { type EmboscadaWilddraw } from "./contratosEmboscadaWilddraw.ts";
import { type EmboscadaWilddraw } from "./contratosEmboscadaWilddraw.ts";
import type {Ponto} from "./tiposEstadoLimiarWilddraw.ts";

export const AVISO_EMBOSCADA_TICKS=72;

const distancia=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const hash=(semente:number,i:number)=>{let h=(semente^Math.imul(i+1,0x9e3779b9))>>>0;h=Math.imul(h^(h>>>16),0x85ebca6b);return (h^(h>>>13))>>>0;};
/** Escolhe duas entradas realmente opostas à posição média do grupo, sem consumir RNG de combate. */
export function planejarEmboscadaWilddraw(onda:number,tempo:number,semente:number,pontos:readonly Ponto[],vivos:readonly Ponto[],seguro:(p:Ponto)=>boolean):EmboscadaWilddraw|undefined{
 if(!vivos.length)return;
 const c={x:vivos.reduce((s,j)=>s+j.x,0)/vivos.length,y:vivos.reduce((s,j)=>s+j.y,0)/vivos.length};
 const candidatos=pontos.map((p,i)=>({p,d:distancia(p,c),ruido:hash(semente^onda,i)/0xffffffff})).filter(a=>a.d>=3.6&&seguro(a.p)).sort((a,b)=>Math.abs(a.d-6.4)-Math.abs(b.d-6.4)+(a.ruido-b.ruido)*.8);
 // Um ponto por setor, mais alternativas para quando a margem estiver ocupada.
 const setores=Array.from({length:12},()=>[] as typeof candidatos);
 for(const a of candidatos){const ang=Math.atan2(a.p.y-c.y,a.p.x-c.x);const i=Math.min(11,Math.floor((ang+Math.PI)*6/Math.PI));if(setores[i].length<8)setores[i].push(a);}
 const disponiveis=setores.flat().sort((a,b)=>Math.abs(a.d-6.4)-Math.abs(b.d-6.4)+(a.ruido-b.ruido)*.8);
 for(const a of disponiveis)for(const b of disponiveis){
  const dot=((a.p.x-c.x)*(b.p.x-c.x)+(a.p.y-c.y)*(b.p.y-c.y))/(a.d*b.d);
  if(dot<=-.5&&distancia(a.p,b.p)>=7.2)return {onda,inicio:tempo,chega:tempo+AVISO_EMBOSCADA_TICKS,pontos:[{...a.p},{...b.p}]};
 }
}
export function validarEmboscadaWilddraw(v:unknown,onda:number,tempo:number):boolean{
 if(v===undefined)return true;
 if(!v||typeof v!=="object")return false;
 const e=v as EmboscadaWilddraw;
 return e.onda===onda&&Number.isSafeInteger(e.inicio)&&e.inicio>=0&&e.inicio<=tempo&&e.chega===e.inicio+AVISO_EMBOSCADA_TICKS&&e.chega>=tempo&&Array.isArray(e.pontos)&&e.pontos.length===2&&e.pontos.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=.55&&p.x<=27.45&&p.y>=.55&&p.y<=17.45)&&distancia(e.pontos[0],e.pontos[1])>=7.2;
}
