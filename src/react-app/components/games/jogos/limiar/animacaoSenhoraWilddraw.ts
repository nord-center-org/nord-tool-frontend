import {Box3,MathUtils,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_SENHORA={Caminhada:1.62,Ataque:2.48,Morte:2.65} as const;
export function controlarSenhora(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:senhora:"+n)!,corpo=p("corpo"),mascara=p("mascara"),coroa=Array.from({length:13},(_,i)=>p("coroa:"+i)),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("perna:"+s+":"+i),c:p("canela:"+s+":"+i)})));
 if(!corpo||!mascara||!coroa.every(Boolean)||patas.some(l=>!l.o||!l.c))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]);
 const pulse=(t:number,a:number,b:number,c:number,d:number)=>MathUtils.smoothstep(t,a,b)*(1-MathUtils.smoothstep(t,c,d));
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_SENHORA.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
 const abrir=at?pulse(t,0,.52,1.66,2.48):0,esq=at?pulse(t,.36,.65,.76,1.03):0,dir=at?pulse(t,1.12,1.41,1.52,1.90):0,cair=d?MathUtils.smoothstep(t,.26,2.2):0;
 corpo.position.copy(orig);corpo.rotation.set(-.10*abrir+.10*(esq+dir)+.15*cair,0,.05*(esq-dir)+(m?.04*Math.sin(f):0));
 mascara.rotation.x=-.19*abrir+.22*(esq+dir)+.37*cair;
 coroa.forEach((o,i)=>{const a=.28+i/12*Math.PI*1.55,w=at?pulse(t-i*.018,.35,.66,.82,1.16)+pulse(t-i*.018,1.05,1.39,1.55,2.08):0;o.rotation.set(Math.sin(a)*(.13*abrir+.25*w+.65*cair),0,-Math.cos(a)*(.13*abrir+.25*w+.65*cair));});
 patas.forEach(({s,i,o,c},j)=>{const fase=f+(i+(s===1?1:0))*Math.PI,lift=m?Math.max(0,Math.sin(fase)):0,impacto=i===1?(s===-1?esq:dir):0;o.position.y=alt[j][0];o.rotation.set(m?.22*Math.cos(fase):-.32*impacto,0,s*(.28*impacto+.43*cair));c.rotation.x=m?-.35*lift:-.22*impacto;c.rotation.z=s*.72*cair;if(m||at)o.position.y+=alt[j][1]+.14*lift**2+.22*impacto-b.setFromObject(o,true).min.y;});
 if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
