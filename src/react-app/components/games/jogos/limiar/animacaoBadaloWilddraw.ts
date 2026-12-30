import {Box3,MathUtils,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_BADALO={Caminhada:1.65,Ataque:2.15,Morte:2.55} as const;
export function controlarBadalo(g:Group){
 const p=(n:string)=>g.getObjectByName("badalo-quebrado:"+n),corpo=p("corpo"),cabeca=p("cabeca"),badalo=p("badalo");
 const membros=[-1,1].map(l=>({l,perna:p("perna:"+l)!,canela:p("canela:"+l)!,braco:p("braco:"+l)!}));
 if(!corpo||!cabeca||!badalo||membros.some(o=>!o.perna||!o.canela||!o.braco))return undefined;
 const base=corpo.position.clone(),b=new Box3(),v=new Vector3(),min=()=>{g.updateWorldMatrix(true,true);return b.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;},piso=min();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
  const a=anda?t*TAU/TEMPOS_BADALO.Caminhada:0,q=Math.sin(a);
  const prepara=ataca?s(t,.03,.69)*(1-s(t,.72,.96)):0;
  const bate=ataca?s(t,.69,.96)*(1-s(t,1.10,1.97)):0;
  const rebote=ataca?Math.sin((t-.96)*13)*s(t,.96,1.03)*(1-s(t,1.25,1.96)):0;
  const ajoelha=morre?s(t,.12,.87):0,cai=morre?s(t,.68,2.3):0;
  corpo.position.set(base.x+.045*q+.28*cai,base.y+(anda?.04*Math.sin(a*2):0)-.06*prepara+.07*bate-.53*ajoelha,base.z-.07*prepara+.13*bate);
  corpo.rotation.set(.045*q-.10*prepara+.28*bate+.16*ajoelha-1.72*cai,-.06*q-.26*prepara+.25*bate,.065*q-.12*cai);
  cabeca.rotation.set(.09*q-.14*prepara+.22*bate+.45*ajoelha,0,.23*cai);
  for(const {l,perna,canela,braco} of membros){
   const f=a+(l<0?Math.PI:0),passo=anda?Math.sin(f):0,lev=anda?Math.max(0,Math.cos(f)):0;
   perna.rotation.set(.38*passo+.20*prepara-.24*bate+.89*ajoelha-.66*cai,0,l*(-.07*lev-.34*cai));
   canela.rotation.x=-.44*lev-.12*prepara+.19*bate-1.2*ajoelha+.96*cai;
   braco.rotation.set(-.23*passo+(l>0?-1.12*prepara+1.04*bate:.24*prepara-.35*bate)+.14*cai,0,l*(.18*prepara+.12*bate+.03*cai));
  }
  badalo.rotation.set(.30*Math.sin(a-.55)*(anda?1:0)+.84*prepara-1.23*bate+.27*rebote+.12*cai,0,.07*q-.18*bate-.10*cai);
  corpo.position.y+=piso-min();
 };
}
