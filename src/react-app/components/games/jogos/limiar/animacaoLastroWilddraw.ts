import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_LASTRO={Caminhada:1.52,Ataque:1.75,Morte:2.12} as const;
export function controlarLastro(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:lastro:"+n)!;
 const corpo=p("corpo"),elmo=p("elmo"),anc=p("ancora"),lados=[-1,1].map(s=>({s,c:p("coxa:"+s),k:p("canela:"+s),b:p("bota:"+s),br:p("braco:"+s),an:p("ante:"+s)}));
 if(!corpo||!elmo||!anc||lados.some(l=>!l.c||!l.k||!l.b||!l.br||!l.an))return;
 const box=new Box3(),piso=box.setFromObject(g,true).min.y,base=corpo.position.clone();
 return(mov:MovimentoMob|undefined,t=0)=>{
  const w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte",f=t*2*Math.PI/TEMPOS_LASTRO.Caminhada;
  const prep=a?MathUtils.smoothstep(t,0,.64)*(1-MathUtils.smoothstep(t,.64,.88)):0;
  const golpe=a?MathUtils.smoothstep(t,.64,.88)*(1-MathUtils.smoothstep(t,1.03,1.75)):0;
  const d=m?MathUtils.smoothstep(t,.32,1.82):0,joelho=m?MathUtils.smoothstep(t,0,.55)*(1-MathUtils.smoothstep(t,.90,1.82)):0;
  corpo.position.copy(base);corpo.position.z+=.22*golpe;
  corpo.rotation.set(-.12*prep+.25*golpe-1.43*d,0,-.09*d+(w?.054*Math.cos(f):0));
  elmo.rotation.x=.12*prep-.13*golpe+.22*d;
  for(const [i,l] of lados.entries()){
   const fase=f+i*Math.PI,onda=w?Math.cos(fase):0,lev=w?Math.max(0,Math.sin(fase))**2:0;
   l.c.rotation.set(.24*onda-.42*joelho-.08*d,0,l.s*.13*d);l.k.rotation.x=.43*lev+.82*joelho;l.b.rotation.x=-.18*lev-.15*joelho;
   l.br.rotation.set(-.22*onda+(l.s===-1?-1.55*prep-.36*golpe:-.41*prep-.55*golpe)-.43*d,0,l.s*(.19*prep+.30*d));
   l.an.rotation.x=l.s===-1?-.57*prep+.20*golpe+.13*d:-.38*prep+.16*d;
  }
  anc.rotation.set(.38*prep-.20*golpe+.52*d,0,-.22*prep-.37*d);
  if(mov)corpo.position.y+=piso-box.setFromObject(g,true).min.y;
 };
}
