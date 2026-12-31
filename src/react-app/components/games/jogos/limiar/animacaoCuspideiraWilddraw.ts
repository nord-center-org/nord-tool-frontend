import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_CUSPIDEIRA={Caminhada:1.24,Ataque:1.95,Morte:1.82} as const;
export function controlarCuspideira(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:cuspideira:"+n)!;
 const corpo=p("corpo"),funis=[-1,0,1].map(i=>({i,o:p("funil:"+i),r:p("resina:"+i)})),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("pata:"+s+":"+i)})));
 if(!corpo||funis.some(l=>!l.o||!l.r)||patas.some(l=>!l.o))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]),bases=funis.map(l=>l.r.position.clone());
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_CUSPIDEIRA.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const preparo=at?MathUtils.smoothstep(t,0,.30)*(1-MathUtils.smoothstep(t,1.25,1.95)):0,cair=d?MathUtils.smoothstep(t,.18,1.45):0;
   corpo.position.copy(orig);corpo.rotation.set(-.10*preparo,0,1.45*cair+(m?.05*Math.sin(f):0));
   funis.forEach(({i,o,r},j)=>{
     const ts=t-(.34+j*.38),carga=at?MathUtils.smoothstep(ts,-.24,0)*(1-MathUtils.smoothstep(ts,.02,.15)):0;
     const pulso=at?MathUtils.smoothstep(ts,0,.12)*(1-MathUtils.smoothstep(ts,.22,.44)):0,dist=at&&ts<.46?MathUtils.smoothstep(ts,.04,.36):0;
     o.rotation.set(.09*preparo-.27*pulso+.24*cair+(m?.07*Math.sin(f+i*.4):0),0,i*.16*cair);
     r.position.copy(bases[j]);r.position.z+=.65*dist;r.position.y-=.12*dist*dist;
     const vis=at&&ts>.04?1-MathUtils.smoothstep(ts,.26,.42)+MathUtils.smoothstep(ts,.49,.66):1;
     r.scale.setScalar((1+.45*carga)*vis*(1-cair));
   });
   patas.forEach(({o,s,i},j)=>{
     const fase=f+(i+(s===1?1:0))*Math.PI,lift=m?.092*Math.max(0,Math.sin(fase))**2:0;
     o.position.y=alt[j][0];o.rotation.set(0,m?s*.13*Math.cos(fase):0,s*(lift-.53*cair+.06*preparo));
     if(m||at)o.position.y+=alt[j][1]+lift-b.setFromObject(o,true).min.y;
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
