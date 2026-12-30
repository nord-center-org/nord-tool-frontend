import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_GARCA_COSTA={Caminhada:1.08,Ataque:1.26,Morte:1.72} as const;
export function controlarGarcaCosta(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:garca:"+n)!;
 const corpo=p("corpo"),pes=p("pescoco"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,coxa:p("coxa:"+s),canela:p("canela:"+s),pe:p("pe:"+s),asa:p("asa:"+s)}));
 if(!corpo||!pes||!cab||lados.some(l=>!l.coxa||!l.canela||!l.pe||!l.asa))return;
 const b=new Box3(),piso=b.setFromObject(g,true).min.y,base=corpo.position.clone();
 return(mov:MovimentoMob|undefined,t=0)=>{
  const f=t*2*Math.PI/TEMPOS_GARCA_COSTA.Caminhada,w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte";
  const rec=a?MathUtils.smoothstep(t,0,.38)*(1-MathUtils.smoothstep(t,.38,.57)):0;
  const bic=a?MathUtils.smoothstep(t,.38,.58)*(1-MathUtils.smoothstep(t,.69,1.26)):0;
  const d=m?MathUtils.smoothstep(t,.08,1.28):0;
  corpo.position.copy(base);corpo.rotation.set(.10*bic,0,-1.47*d+(w?.035*Math.sin(f):0));
  pes.rotation.set(-.45*rec+.76*bic+.47*d+(w?.07*Math.sin(2*f):0),0,.21*d);
  cab.rotation.set(.18*rec-.40*bic+.34*d,0,-.21*d);
  for(const [i,l] of lados.entries()){
    const fase=f+i*Math.PI,onda=w?Math.cos(fase):0,lev=w?Math.max(0,Math.sin(fase))**2:0;
    l.coxa.rotation.set(.48*onda-.83*d,0,-l.s*.48*d);
    l.canela.rotation.set(-.72*lev+1.88*d,0,0);
    l.pe.rotation.x=.30*lev-.58*d;
    l.asa.rotation.set(.15*bic,0,l.s*(.09*lev+.30*rec+-1.18*d));
  }
  if(mov)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
