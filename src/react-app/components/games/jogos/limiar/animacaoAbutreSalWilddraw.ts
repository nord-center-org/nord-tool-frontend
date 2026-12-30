import {Box3,MathUtils,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_ABUTRE_SAL={Voo:.96,Ataque:1.54,Morte:1.96} as const;
export function controlarAbutreSal(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:abutre:"+n)!,corpo=p("corpo"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,asa:p("asa:"+s),pata:p("pata:"+s),penas:Array.from({length:9},(_,i)=>p("pena:"+s+":"+i))}));
 if(!corpo||!cab||lados.some(l=>!l.asa||!l.pata||!l.penas.every(Boolean)))return;
 const b=new Box3(),orig=corpo.position.clone();
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_ABUTRE_SAL.Voo,m=(mov==="Voo"||mov==="Caminhada"),at=mov==="Ataque",d=mov==="Morte";
 const rec=at?MathUtils.smoothstep(t,0,.43)*(1-MathUtils.smoothstep(t,.45,.64)):0,bote=at?MathUtils.smoothstep(t,.45,.69)*(1-MathUtils.smoothstep(t,.90,1.54)):0,cair=d?MathUtils.smoothstep(t,.12,1.60):0;
 corpo.position.copy(orig);corpo.position.y+=(m?.085*Math.sin(f-.5):0)+.14*rec-.24*bote;corpo.position.z+=.24*bote;corpo.rotation.set(-.17*rec+.39*bote+.10*cair,0,1.56*cair+(m?.035*Math.sin(f):0));cab.rotation.x=.20*bote+.24*cair-.14*rec;
 lados.forEach(l=>{l.asa.rotation.set(.10*bote,l.s*(.53*bote+1.28*cair),l.s*((m?.57*Math.sin(f):0)+.51*rec-.33*bote-.19*cair));l.pata.rotation.x=m?.17*Math.sin(f-.8):-.68*bote+.28*cair;l.penas.forEach((o,i)=>o.rotation.set(m?.12*Math.sin(f-i*.11):.14*bote+.18*cair,0,l.s*(m?.09*Math.sin(f-i*.16):.10*cair)));});
 if(d)corpo.position.y+=(.02-b.setFromObject(g,true).min.y)*cair;
 };
}
