import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_QUEBRA={Caminhada:1.25,Ataque:1.84,Morte:2.03} as const;
export function controlarQuebra(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:quebra:"+n)!;
 const corpo=p("corpo"),lados=[-1,1].map(s=>({s,br:p("braco:"+s),olho:p("olho:"+s),pin:[-1,1].map(j=>p("pinca:"+s+":"+j)),patas:[0,1,2,3].map(i=>p("pata:"+s+":"+i))}));
 if(!corpo||lados.some(l=>!l.br||!l.olho||!l.pin.every(Boolean)||!l.patas.every(Boolean)))return;
 const b=new Box3(),piso=b.setFromObject(g,true).min.y,base=corpo.position.clone(),alt=lados.map(l=>l.patas.map(o=>[o.position.y,b.setFromObject(o,true).min.y]));
 return(mov:MovimentoMob|undefined,t=0)=>{
  const w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte",f=t*2*Math.PI/TEMPOS_QUEBRA.Caminhada;
  const prep=a?MathUtils.smoothstep(t,0,.62)*(1-MathUtils.smoothstep(t,.62,.86)):0;
  const golpe=a?MathUtils.smoothstep(t,.62,.86)*(1-MathUtils.smoothstep(t,1.03,1.84)):0;
  const segundo=a?MathUtils.smoothstep(t,.92,1.16)*(1-MathUtils.smoothstep(t,1.27,1.84)):0;
  const d=m?MathUtils.smoothstep(t,.16,1.72):0;
  corpo.position.copy(base);corpo.position.x+=w?.065*Math.sin(f):0;corpo.position.z+=.20*golpe+.10*segundo;
  corpo.rotation.set(-.12*prep+.09*golpe,0,m?2.98*d:w?.048*Math.sin(f):.07*prep-.08*golpe);
  for(const [i,l] of lados.entries()){
   const prim=l.s===1,batida=prim?golpe:segundo;
   l.br.rotation.set((prim?-.78*prep:-.26*golpe)+.40*batida+.27*d,l.s*(-.33*prep+.25*batida),l.s*.13*d);
   l.olho.rotation.set(-.16*prep+.30*d,0,l.s*.21*d);
   l.pin.forEach((o,j)=>{o.rotation.y=(j===0?-1:1)*((prim?.47*prep:.32*golpe)-.31*batida);});
   l.patas.forEach((o,j)=>{
    const fase=f+(i+j)*Math.PI+j*.13,lev=w?.12*Math.max(0,Math.sin(fase))**2:0;
    o.position.y=alt[i][j][0];o.rotation.set(0,w?l.s*.17*Math.cos(fase):l.s*.55*d,l.s*(lev-1.15*d));
    if(mov&&!m)o.position.y+=alt[i][j][1]+lev-b.setFromObject(o,true).min.y;
   });
  }
  if(m)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
