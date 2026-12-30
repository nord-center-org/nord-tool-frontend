import {Box3,MathUtils,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_CENTOPEIA_SAL={Caminhada:1.12,Ataque:1.66,Morte:2.12} as const;
export function controlarCentopeiaSal(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:centopeia:"+n)!,seg=Array.from({length:9},(_,i)=>({o:p("seg:"+i),patas:[-1,1].map(s=>p("pata:"+s+":"+i))})),antenas=[-1,1].map(s=>p("antena:"+s));
 if(seg.some(l=>!l.o||!l.patas.every(Boolean))||!antenas.every(Boolean))return;
 const b=new Box3(),base=seg.map(l=>({pos:l.o.position.clone(),piso:b.setFromObject(l.o,true).min.y,alt:l.patas.map(o=>[o.position.y,b.setFromObject(o,true).min.y])}));
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_CENTOPEIA_SAL.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
 seg.forEach(({o,patas},i)=>{
   const fase=f-i*.57,rec=at?MathUtils.smoothstep(t-i*.025,0,.36)*(1-MathUtils.smoothstep(t-i*.025,.39,.61)):0,golpe=at?MathUtils.smoothstep(t-i*.025,.38,.63)*(1-MathUtils.smoothstep(t-i*.025,.86,1.43)):0,cair=d?MathUtils.smoothstep(t-i*.07,0,1.48):0;
   o.position.copy(base[i].pos);o.position.x+=m?.085*Math.sin(fase):.05*rec*Math.sin(i*.7);o.position.z+=(-.095*rec+.16*golpe)*(1-i/13);
   o.rotation.set(-.14*rec*(1-i/9),m?.085*Math.cos(fase):0,2.74*cair);
   patas.forEach((p,j)=>{const s=j===0?-1:1,k=fase+j*Math.PI,lift=m?.064*Math.max(0,Math.sin(k))**2:0;p.position.y=base[i].alt[j][0];p.rotation.set(0,m?s*.16*Math.cos(k):0,s*(lift-.5*cair+.10*rec));if(m||at)p.position.y+=base[i].alt[j][1]+lift-b.setFromObject(p,true).min.y;});
   if(d)o.position.y+=base[i].piso-b.setFromObject(o,true).min.y;
   if(i===0)antenas.forEach((a,j)=>a.rotation.set(.36*rec-.24*golpe+(m?.14*Math.sin(f+j*.7):0),0,0));
 });
 };
}
