import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_BESOURO_RESINA={Caminhada:.82,Ataque:1.18,Morte:1.65} as const;
export function controlarBesouroResina(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:besouro:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,asa:p("elitro:"+s),antena:p("antena:"+s),patas:[0,1,2].map(i=>p("pata:"+s+":"+i))}));
 if(!corpo||!cab||lados.some(l=>!l.asa||!l.antena||!l.patas.every(Boolean)))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=lados.map(l=>l.patas.map(o=>[o.position.y,b.setFromObject(o,true).min.y]));
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_BESOURO_RESINA.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const recuo=at?MathUtils.smoothstep(t,0,.32)*(1-MathUtils.smoothstep(t,.33,.53)):0;
   const golpe=at?MathUtils.smoothstep(t,.32,.51)*(1-MathUtils.smoothstep(t,.66,1.18)):0;
   const cair=d?MathUtils.smoothstep(t,.15,1.25):0,espasmo=d?Math.sin(t*27)*(1-cair)*.14:0;
   corpo.position.copy(orig);corpo.position.z+=-.13*recuo+.18*golpe;
   corpo.rotation.set(.14*recuo-.18*golpe,0,3.08*cair+(m?.025*Math.sin(f):0));
   cab.rotation.set(-.28*recuo+.36*golpe,0,0);
   for(const [i,l] of lados.entries()){
     l.asa.rotation.set(-.07*recuo,0,l.s*(.13*recuo+.27*cair));
     l.antena.rotation.set(.23*golpe+(m?.13*Math.sin(f+i):0),l.s*(.22*recuo-.18*golpe),0);
     l.patas.forEach((o,j)=>{
       const fase=f+(i+j)*Math.PI+j*.10,lift=m?.075*Math.max(0,Math.sin(fase))**2:0;
       o.position.y=alt[i][j][0];o.rotation.set(0,m?l.s*.17*Math.cos(fase):l.s*.12*golpe,l.s*(lift-.65*cair+espasmo));
       if(m||at)o.position.y+=alt[i][j][1]+lift-b.setFromObject(o,true).min.y;
     });
   }
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
