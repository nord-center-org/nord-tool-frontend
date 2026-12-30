import {Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_MOSCA={Caminhada:1.10,Ataque:1.96,Morte:2.18} as const;
export function controlarMosca(g:Group){
 const p=(n:string)=>g.getObjectByName("mosca-lamparina:"+n),corpo=p("corpo"),cabeca=p("cabeca"),abdomen=p("abdomen");
 const lados=[-1,1].map(l=>({l,antena:p("antena:"+l)!,asas:[0,1].map(i=>p("asa:"+l+":"+i)!),pernas:[0,1,2].map(i=>p("perna:"+l+":"+i)!)}));
 if(!corpo||!cabeca||!abdomen||lados.some(o=>!o.antena||[...o.asas,...o.pernas].some(x=>!x)))return undefined;
 const luz=new Map<MeshStandardMaterial,number>();for(const parte of [abdomen,cabeca])parte.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0)luz.set(o.material,o.material.emissiveIntensity);});
 const base=corpo.position.clone(),b=new Box3(),v=new Vector3();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);const voo=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
  const a=TAU*t/TEMPOS_MOSCA.Caminhada,f=voo?Math.sin(a):0;
  const carga=ataque?s(t,.08,.73)*(1-s(t,.86,1.10)):0,pulso=ataque?s(t,.70,.87)*(1-s(t,.91,1.16)):0,recuo=ataque?s(t,.85,1.02)*(1-s(t,1.08,1.77)):0;
  const cai=morte?s(t,.22,1.39):0,cessa=morte?s(t,.47,1.89):0,estol=morte?s(t,.06,.28)*(1-s(t,.50,1.15)):0;
  corpo.position.set(base.x+.052*f+.13*cai,base.y+(voo?.064*Math.sin(a-.4):0)+.07*carga-.055*recuo-.96*cai,base.z-.065*carga+.14*pulso-.09*recuo);
  corpo.rotation.set(.08*f-.24*carga+.35*recuo+.12*cessa,.16*f+.33*estol,.1*f+.48*estol-1.14*cessa);
  cabeca.rotation.set(-.1*f+.23*carga-.24*pulso+.18*cessa,0,0);
  abdomen.rotation.x=.14*f-.41*carga+.49*pulso+.24*cessa;abdomen.scale.set(1+.13*carga,1+.18*carga,1+.08*pulso);
  for(const {l,antena,asas,pernas} of lados){
   antena.rotation.set(.13*f-.22*carga+.18*recuo+.42*cessa,0,l*.09*f);
   asas.forEach((asa,i)=>{const batida=(voo||ataque?Math.sin(a*4-i*.72)*(1-.56*carga):0)+estol*Math.sin(23*t-i*.9);
    asa.rotation.set(.10*batida+.16*cessa,l*(.12*batida+1.25*cessa),l*(.48*batida-.16*carga+.20*pulso-.08*cessa));});
   pernas.forEach((perna,i)=>{perna.rotation.set(.15*(voo?Math.sin(a-i*.45):0)-.28*carga+.1*pulso-.48*cessa,0,l*(.12*estol-1.12*cessa));});
  }
  for(const [m,intensidade] of luz)m.emissiveIntensity=intensidade*(1+.34*f+.9*carga+2.2*pulso)*(1-cessa);
  if(morte){g.updateWorldMatrix(true,true);const falta=g.getWorldPosition(v).y+.025-b.setFromObject(corpo,true).min.y;corpo.position.y+=Math.max(0,falta)+Math.min(0,falta)*cessa;}
 };
}
