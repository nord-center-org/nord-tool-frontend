import {Box3,MathUtils,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_BISAO_SAL={Caminhada:1.30,Ataque:1.64,Morte:2.02} as const;
export function controlarBisaoSal(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:bisao:"+n)!,corpo=p("corpo"),cab=p("cabeca"),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("perna:"+s+":"+i),c:p("canela:"+s+":"+i)})));
 if(!corpo||!cab||patas.some(l=>!l.o||!l.c))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]);
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_BISAO_SAL.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
 const rec=at?MathUtils.smoothstep(t,0,.46)*(1-MathUtils.smoothstep(t,.48,.73)):0,golpe=at?MathUtils.smoothstep(t,.48,.76)*(1-MathUtils.smoothstep(t,.92,1.64)):0,cair=d?MathUtils.smoothstep(t,.38,1.64):0,joelho=d?MathUtils.smoothstep(t,0,.55):0;
 corpo.position.copy(orig);corpo.position.z+=-.10*rec+.26*golpe;corpo.rotation.set(.09*rec-.12*golpe,0,1.57*cair+(m?.034*Math.sin(f):0));cab.rotation.set(.38*rec+.18*golpe+.19*joelho,0,m?.035*Math.sin(f):0);
 patas.forEach(({s,i,o,c},j)=>{const fase=f+(i+(s===1?1:0))*Math.PI,lift=m?Math.max(0,Math.sin(fase)):0,raspa=at&&s===-1&&i===1?rec*Math.sin(t*17)**2:0;o.position.y=alt[j][0];o.rotation.set(m?.22*Math.cos(fase):.12*rec-.29*golpe+.27*joelho-.31*raspa,0,s*.15*cair);c.rotation.x=m?-.37*lift:-.49*joelho-.16*raspa;if(m||at)o.position.y+=alt[j][1]+.12*lift**2+.05*raspa-b.setFromObject(o,true).min.y;});
 if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
