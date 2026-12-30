import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_GUINCHO={Caminhada:1.42,Ataque:1.96,Morte:2.28} as const;
export function controlarGuincho(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:guincho:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),tambor=p("tambor"),lados=[-1,1].map(s=>({s,braco:p("braco:"+s),punho:p("punho:"+s),perna:p("perna:"+s),canela:p("canela:"+s)}));
 if(!corpo||!cab||!tambor||lados.some(l=>!l.braco||!l.punho||!l.perna||!l.canela))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=lados.map(l=>[l.perna.position.y,b.setFromObject(l.perna,true).min.y]);
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_GUINCHO.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const subir=at?MathUtils.smoothstep(t,0,.66)*(1-MathUtils.smoothstep(t,.68,.96)):0,batida=at?MathUtils.smoothstep(t,.65,.96)*(1-MathUtils.smoothstep(t,1.11,1.96)):0,cair=d?MathUtils.smoothstep(t,.50,1.92):0,joelho=d?MathUtils.smoothstep(t,.02,.62):0;
   corpo.position.copy(orig);corpo.rotation.set(-.10*subir+.25*batida+1.52*cair,0,m?.05*Math.sin(f):0);
   cab.rotation.x=.15*subir-.22*batida+.25*joelho;tambor.rotation.x=at?Math.PI*4*MathUtils.smoothstep(t,0,1.96):0;
   lados.forEach((l,i)=>{
     const fase=f+i*Math.PI,lift=m?Math.max(0,Math.sin(fase)):0;
     l.braco.rotation.set(m?-.20*Math.cos(fase):-1.95*subir+.46*batida-.30*cair,0,l.s*(.15*subir+.10*cair));
     l.punho.rotation.x=m?-.12*lift:-.46*subir+.38*batida;
     l.perna.position.y=alt[i][0];l.perna.rotation.set(m?.32*Math.cos(fase):-.24*batida-.56*joelho,0,l.s*.10*cair);
     l.canela.rotation.x=m?-.32*lift:.62*joelho;
     if(m||at)l.perna.position.y+=alt[i][1]+.13*lift**2-b.setFromObject(l.perna,true).min.y;
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
