import {Box3,MathUtils,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_TROMBETA={Caminhada:1.26,Ataque:1.74,Morte:1.84} as const;
export function controlarTrombeta(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:trombeta:"+n)!,corpo=p("corpo"),funil=p("funil"),poeira=p("poeira"),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("pata:"+s+":"+i)})));
 if(!corpo||!funil||!poeira||patas.some(l=>!l.o))return;
 const b=new Box3(),orig=corpo.position.clone(),origP=poeira.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]);
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_TROMBETA.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
 const carga=at?MathUtils.smoothstep(t,0,.48)*(1-MathUtils.smoothstep(t,.50,.74)):0,sopro=at?MathUtils.smoothstep(t,.48,.68)*(1-MathUtils.smoothstep(t,.86,1.36)):0,cair=d?MathUtils.smoothstep(t,.18,1.42):0;
 corpo.position.copy(orig);corpo.rotation.set(-.10*carga+.14*sopro,0,1.57*cair+(m?.045*Math.sin(f):0));
 funil.scale.set(1+.10*carga,1+.08*carga-.18*cair,1-.12*carga+.09*sopro);funil.rotation.set(-.11*carga+.15*sopro+.25*cair,0,m?.05*Math.sin(f):0);
 poeira.visible=at&&t>=.52&&t<=1.28;poeira.position.copy(origP);poeira.position.z+=poeira.visible?MathUtils.smoothstep(t,.52,1.28)*.85:0;poeira.scale.setScalar(poeira.visible?.1+1.1*sopro:0);
 patas.forEach(({s,i,o},j)=>{const fase=f+(i+(s===1?1:0))*Math.PI,lift=m?.09*Math.max(0,Math.sin(fase))**2:0;o.position.y=alt[j][0];o.rotation.set(0,m?s*.15*Math.cos(fase):0,s*(lift-.48*cair+.07*carga));if(m||at)o.position.y+=alt[j][1]+lift-b.setFromObject(o,true).min.y;});
 if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
