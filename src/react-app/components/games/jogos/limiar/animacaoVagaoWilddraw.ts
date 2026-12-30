import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_VAGAO={Caminhada:1.20,Ataque:1.42,Morte:2.0} as const;
export function controlarVagao(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:vagao:"+n)!;
 const corpo=p("corpo"),mand=p("mandibula"),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("pata:"+s+":"+i)})));
 if(!corpo||!mand||patas.some(l=>!l.o))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]);
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_VAGAO.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const abrir=at?MathUtils.smoothstep(t,0,.47)*(1-MathUtils.smoothstep(t,.51,.69)):0,fechar=at?MathUtils.smoothstep(t,.47,.69)*(1-MathUtils.smoothstep(t,.78,1.42)):0,cair=d?MathUtils.smoothstep(t,.16,1.58):0;
   corpo.position.copy(orig);corpo.position.z+=-.10*abrir+.20*fechar;corpo.rotation.set(-.12*abrir+.15*fechar,0,1.67*cair+(m?.047*Math.sin(f):0));
   mand.rotation.x=-.85*abrir+.12*fechar-.27*cair;
   patas.forEach(({o,s,i},j)=>{
     const ciclo=f+(i+(s===1?1:0))*Math.PI;const lift=m?.13*Math.max(0,Math.sin(ciclo))**2:0;
     o.position.y=alt[j][0];o.rotation.set(m?.23*Math.cos(ciclo):.13*abrir-.22*fechar,0,s*(-.54*cair+.08*fechar));
     if(m||at)o.position.y+=alt[j][1]+lift-b.setFromObject(o,true).min.y;
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
