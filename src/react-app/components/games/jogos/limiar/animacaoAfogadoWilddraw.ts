import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_AFOGADO={Caminhada:1.36,Ataque:1.52,Morte:2.0} as const;
export function controlarAfogado(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:afogado:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),rede=Array.from({length:8},(_,i)=>p("rede:"+i)),lados=[-1,1].map(s=>({s,coxa:p("coxa:"+s),canela:p("canela:"+s),pe:p("pe:"+s),br:p("braco:"+s),ante:p("ante:"+s)}));
 if(!corpo||!cab||!rede.every(Boolean)||lados.some(l=>!l.coxa||!l.canela||!l.pe||!l.br||!l.ante))return;
 const b=new Box3(),piso=b.setFromObject(g,true).min.y,base=corpo.position.clone();
 return(mov:MovimentoMob|undefined,t=0)=>{
  const f=t*2*Math.PI/TEMPOS_AFOGADO.Caminhada,w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte";
  const prep=a?MathUtils.smoothstep(t,0,.43)*(1-MathUtils.smoothstep(t,.43,.65)):0;
  const golpe=a?MathUtils.smoothstep(t,.43,.67)*(1-MathUtils.smoothstep(t,.83,1.52)):0;
  const d=m?MathUtils.smoothstep(t,.16,1.65):0;
  corpo.position.copy(base);corpo.position.z+=.14*golpe;
  corpo.rotation.set(-.15*prep+.22*golpe+1.57*d+(w?.08+.034*Math.sin(2*f):0),0,w?.06*Math.cos(f):.12*d);
  cab.rotation.set(.19*prep-.15*golpe-.30*d,0,.15*d);
  for(const [i,l] of lados.entries()){
   const fase=f+i*Math.PI,onda=w?Math.cos(fase):0,lev=w?Math.max(0,Math.sin(fase))**2:0;
   l.coxa.rotation.set(.27*onda+.24*d,0,l.s*.08*d);l.canela.rotation.x=.42*lev+.26*d;l.pe.rotation.x=-.16*lev-.18*d;
   l.br.rotation.set(-.25*onda+.48*prep-1.19*golpe+.22*d,0,l.s*(.15*prep+.16*golpe+.26*d));
   l.ante.rotation.x=-.42*prep-.30*golpe+.16*d;
  }
  rede.forEach((o,i)=>{o.rotation.x=(w?.10*Math.sin(f-i*.22):0)+.12*prep-.31*golpe-.42*d;o.rotation.z=w?.03*Math.sin(f+i*.48):0;});
  if(mov)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
