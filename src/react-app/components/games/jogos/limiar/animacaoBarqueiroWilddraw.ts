import {Box3,MathUtils,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_BARQUEIRO={Caminhada:1.55,Ataque:2.04,Morte:2.37} as const;
export function controlarBarqueiro(g:Group){
 const p=(n:string)=>g.getObjectByName("barqueiro-brejo:"+n),corpo=p("corpo"),cabeca=p("cabeca"),remo=p("remo");
 const membros=[-1,1].map(l=>({l,perna:p("perna:"+l)!,canela:p("canela:"+l)!,pe:p("pe:"+l)!,braco:p("braco:"+l)!,ante:p("antebraco:"+l)!,capas:Array.from({length:5},(_,i)=>p("capa:"+l+":"+i)!)}));
 if(!corpo||!cabeca||!remo||membros.some(o=>!o.perna||!o.canela||!o.pe||!o.braco||!o.ante||o.capas.some(c=>!c)))return undefined;
 const base=corpo.position.clone(),b=new Box3(),v=new Vector3(),min=()=>{g.updateWorldMatrix(true,true);return b.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;},piso=min();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
  const a=anda?t*TAU/TEMPOS_BARQUEIRO.Caminhada:0,q=Math.sin(a);
  const arma=ataca?s(t,.08,.64)*(1-s(t,.70,.93)):0,golpe=ataca?s(t,.64,.93)*(1-s(t,1.05,1.88)):0;
  const dobra=morre?s(t,.07,.78):0,cai=morre?s(t,.62,2.2):0;
  corpo.position.set(base.x+.026*q-.12*cai,base.y+(anda?.032*Math.sin(a*2):0)-.045*arma+.055*golpe-.37*dobra,base.z-.075*arma+.16*golpe);
  corpo.rotation.set(.052*q-.12*arma+.18*golpe+.21*dobra-1.75*cai,.065*q-.46*arma+.49*golpe,.037*q+.12*cai);
  cabeca.rotation.set(-.10*q+.16*arma-.24*golpe+.32*dobra,0,.07*cai);
  remo.rotation.set(.14*q-.71*arma+.93*golpe-.86*cai, -.09*q-.25*arma+.42*golpe,.08*q+.30*arma-.13*golpe+.10*cai);
  for(const {l,perna,canela,pe,braco,ante,capas} of membros){
   const f=a+(l<0?Math.PI:0),passo=anda?Math.sin(f):0,lev=anda?Math.max(0,Math.cos(f)):0;
   perna.rotation.set(.39*passo+.17*arma-.21*golpe+.68*dobra-.58*cai,0,l*.11*dobra);
   canela.rotation.x=-.64*lev-.11*arma+.18*golpe-1.09*dobra+.86*cai;
   pe.rotation.set(-.22*passo+.31*lev-.14*dobra,0,0);
   braco.rotation.set(-.22*passo+(l>0?-1.16*arma+.87*golpe:.26*arma-.34*golpe)+.22*cai,0,l*(.12*arma+.17*golpe+.12*cai));
   ante.rotation.set(-.13*passo+(l>0?-.48*arma+.42*golpe:.12*golpe)+.25*cai,0,l*.20*cai);
   capas.forEach((c,i)=>{const onda=anda?Math.sin(a-i*.35+l*.28):0;c.rotation.set(.10*onda-.14*arma+.30*golpe-.16*cai,0,l*(.05*onda+.11*golpe));});
  }
  corpo.position.y+=piso-min();
 };
}
