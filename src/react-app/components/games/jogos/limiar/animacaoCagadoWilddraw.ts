import {Box3,MathUtils,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_CAGADO={Caminhada:1.9,Ataque:2.06,Morte:2.42} as const;
export function controlarCagado(g:Group){
 const p=(n:string)=>g.getObjectByName("cagado-balsa:"+n),corpo=p("corpo"),cabeca=p("cabeca");
 const pernas=[-1,1].flatMap(l=>[-.3,.23].map(z=>({l,z,perna:p("perna:"+l+":"+z)!,pe:p("pe:"+l+":"+z)!})));
 if(!corpo||!cabeca||pernas.some(o=>!o.perna||!o.pe))return undefined;
 const base=corpo.position.clone(),h0=cabeca.position.clone(),b=new Box3(),v=new Vector3();
 const min=()=>{g.updateWorldMatrix(true,true);return b.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;},piso=min();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
  const a=anda?TAU*t/TEMPOS_CAGADO.Caminhada:0,q=Math.sin(a);
  const recolhe=ataca?s(t,.05,.59)*(1-s(t,.64,.91)):0;
  const investe=ataca?s(t,.58,.91)*(1-s(t,.99,1.86)):0;
  const cai=morre?s(t,.24,2.21):0,tremor=morre?Math.sin(t*15)*s(t,.03,.18)*(1-s(t,.44,1.1)):0;
  corpo.position.set(base.x+.018*q,base.y+(anda?.025*Math.sin(2*a):0)-.045*recolhe+.05*investe-.13*cai,base.z-.07*recolhe+.18*investe);
  corpo.rotation.set(.032*q-.15*recolhe+.14*investe-.045*cai,.025*q,.052*q+.025*tremor+.11*cai);
  cabeca.position.set(h0.x,h0.y-.035*recolhe-.06*cai,h0.z-.17*recolhe+.18*investe-.10*cai);
  cabeca.rotation.set(-.07*q+.12*recolhe+.13*investe-.06*cai,.12*q,0);
  for(const {l,z,perna,pe} of pernas){
   const f=a+((l>0)===(z>0)?0:Math.PI),passo=anda?Math.sin(f):0,lev=anda?Math.max(0,Math.cos(f)):0;
   perna.rotation.set(.24*passo-.18*recolhe+.26*investe,0,l*(.19*lev+.16*recolhe+.94*cai));
   pe.rotation.set(-.32*passo+.16*investe,0,-l*.42*cai);
  }
  corpo.position.y+=piso-min();
 };
}
