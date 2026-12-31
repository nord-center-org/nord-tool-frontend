import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_TOUPEIRA={Caminhada:.92,Ataque:1.46,Morte:1.62} as const;
export function controlarToupeira(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:toupeira:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,frente:p("frente:"+s),tras:p("tras:"+s)}));
 if(!corpo||!cab||lados.some(l=>!l.frente||!l.tras))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=lados.map(l=>[l.frente,l.tras].map(o=>[o.position.y,b.setFromObject(o,true).min.y]));
 const curva=(t:number,a:number,b:number,c:number,d:number)=>MathUtils.smoothstep(t,a,b)*(1-MathUtils.smoothstep(t,c,d));
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_TOUPEIRA.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const preparo=at?curva(t,0,.24,.25,.43):0,esq=at?curva(t,.23,.43,.49,.68):0,dir=at?curva(t,.61,.84,.94,1.26):0;
   const cair=d?MathUtils.smoothstep(t,.12,1.19):0;
   corpo.position.copy(orig);corpo.position.z+=-.09*preparo+.09*(esq+dir);corpo.rotation.set(.12*preparo-.13*(esq+dir),0,1.58*cair+(m?.05*Math.sin(f):0));
   cab.rotation.set(.25*preparo-.18*(esq+dir)+.2*cair,0,m?.07*Math.sin(f):0);
   lados.forEach((l,i)=>{
     const fase=f+i*Math.PI,curso=i===0?esq:dir;
     l.frente.position.y=alt[i][0][0];l.tras.position.y=alt[i][1][0];
     l.frente.rotation.set(m?.29*Math.cos(fase):-.63*curso+.28*preparo,0,l.s*(.13*curso-.32*cair));
     l.tras.rotation.set(m?-.20*Math.cos(fase):.18*preparo,0,l.s*.38*cair);
     if(m){l.frente.position.y+=alt[i][0][1]+.095*Math.max(0,Math.sin(fase))**2-b.setFromObject(l.frente,true).min.y;l.tras.position.y+=alt[i][1][1]+.065*Math.max(0,-Math.sin(fase))**2-b.setFromObject(l.tras,true).min.y;}
     if(at)l.tras.position.y+=alt[i][1][1]-b.setFromObject(l.tras,true).min.y;
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
