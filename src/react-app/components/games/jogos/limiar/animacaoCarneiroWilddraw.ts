import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_CARNEIRO={Caminhada:1.04,Ataque:1.48,Morte:1.82} as const;
export function controlarCarneiro(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:carneiro:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("perna:"+s+":"+i),canela:p("canela:"+s+":"+i)})));
 if(!corpo||!cab||patas.some(l=>!l.o||!l.canela))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]);
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_CARNEIRO.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const preparar=at?MathUtils.smoothstep(t,0,.42)*(1-MathUtils.smoothstep(t,.42,.67)):0;
   const golpe=at?MathUtils.smoothstep(t,.45,.71)*(1-MathUtils.smoothstep(t,.84,1.48)):0,cair=d?MathUtils.smoothstep(t,.25,1.45):0,ajoelhar=d?MathUtils.smoothstep(t,0,.55):0;
   corpo.position.copy(orig);corpo.position.z+=-.13*preparar+.23*golpe;corpo.rotation.set(.10*preparar-.15*golpe,0,1.52*cair+(m?.027*Math.sin(f):0));
   cab.rotation.set(.39*preparar+.21*golpe+.12*ajoelhar,0,m?.035*Math.sin(f):0);
   patas.forEach(({o,s,i,canela},j)=>{
     const fase=f+(i+(s===1?1:0))*Math.PI,levantar=m?Math.max(0,Math.sin(fase)):0;
     o.position.y=alt[j][0];o.rotation.set(m?.31*Math.cos(fase):i===1?-.25*preparar+.36*golpe+.38*ajoelhar:.22*preparar-.22*golpe-.28*ajoelhar,0,s*.18*cair);
     canela.rotation.x=m?-.47*levantar:-.54*ajoelhar;
     if(m||at)o.position.y+=alt[j][1]+.11*levantar**2-b.setFromObject(o,true).min.y;
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
