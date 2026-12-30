import {Box3,MathUtils,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_QUEBRADOR={Caminhada:1.44,Ataque:1.98,Morte:2.12} as const;
export function controlarQuebrador(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:quebrador:"+n)!,corpo=p("corpo"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,b:p("braco:"+s),a:p("ante:"+s),perna:p("perna:"+s)}));
 if(!corpo||!cab||lados.some(l=>!l.b||!l.a||!l.perna))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=lados.map(l=>[l.perna.position.y,b.setFromObject(l.perna,true).min.y,l.b.position.y,b.setFromObject(l.b,true).min.y]);
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_QUEBRADOR.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
 const rec=at?MathUtils.smoothstep(t,0,.67)*(1-MathUtils.smoothstep(t,.70,.98)):0,golpe=at?MathUtils.smoothstep(t,.69,.98)*(1-MathUtils.smoothstep(t,1.14,1.98)):0,cair=d?MathUtils.smoothstep(t,.2,1.7):0;
 corpo.position.copy(orig);corpo.rotation.set(-.16*rec+.25*golpe+1.46*cair,0,.25*cair+(m?.05*Math.sin(f):0));cab.rotation.x=.16*golpe+.30*cair;
 lados.forEach((l,i)=>{const fase=f+i*Math.PI,lift=m?Math.max(0,Math.sin(fase)):0;l.b.position.y=alt[i][2];l.perna.position.y=alt[i][0];l.b.rotation.set(m?-.29*Math.cos(fase):-1.64*rec+.47*golpe+.12*cair,0,l.s*.17*cair);l.a.rotation.x=m?-.26*lift:-.61*rec+.36*golpe-.05*cair;l.perna.rotation.x=m?.20*Math.cos(fase):-.19*golpe+.53*cair;if(m){l.b.position.y+=alt[i][3]+.12*lift**2-b.setFromObject(l.b,true).min.y;l.perna.position.y+=alt[i][1]+.09*Math.max(0,-Math.sin(fase))**2-b.setFromObject(l.perna,true).min.y;}if(at)l.perna.position.y+=alt[i][1]-b.setFromObject(l.perna,true).min.y;});
 if(at||d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
