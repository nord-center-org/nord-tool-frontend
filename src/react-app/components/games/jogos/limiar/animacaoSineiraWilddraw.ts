import {Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_SINEIRA={Caminhada:1.82,Ataque:2.62,Morte:2.45} as const;
export function controlarSineira(g:Group){
 const p=(n:string)=>g.getObjectByName("sineira-boia:"+n),corpo=p("corpo"),sino=p("sino"),topo=p("topo"),gemas=[0,1,2].map(i=>p("gema:"+i)!);
 if(!corpo||!sino||!topo||gemas.some(o=>!o))return undefined;
 const emissivos=[...gemas,sino,topo].map(o=>{const m=new Map<MeshStandardMaterial,number>();o.traverse(x=>{if(x instanceof Mesh&&x.material instanceof MeshStandardMaterial&&x.material.emissiveIntensity>0)m.set(x.material,x.material.emissiveIntensity);});return m;});
 const base=corpo.position.clone(),b=new Box3(),v=new Vector3();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);const voo=mov==="Caminhada",buff=mov==="Ataque",morte=mov==="Morte";
  const a=TAU*t/TEMPOS_SINEIRA.Caminhada,q=voo?Math.sin(a):0;
  const concentra=buff?s(t,.08,.55)*(1-s(t,1.75,2.32)):0;
  const toques=[.59,1.19,1.79].map((inicio,i)=>buff?Math.sin((t-inicio)*13)*s(t,inicio,inicio+.11)*(1-s(t,inicio+.22,inicio+.49))*(i%2?-1:1):0);
  const eco=toques.reduce((a,b)=>a+b,0),desce=morte?s(t,.16,1.43):0,solta=morte?s(t,.52,2.22):0;
  corpo.position.set(base.x+.045*q+.10*desce,base.y+(voo?.075*Math.sin(a-.2):0)+.105*concentra+.025*eco-.97*desce,base.z+.045*(voo?Math.cos(a):0));
  corpo.rotation.set(.055*q+.10*eco-.40*solta,.11*q+.20*concentra,.07*q-.08*eco-1.15*solta);
  sino.rotation.set(.19*(voo?Math.sin(a-.61):0)+.54*eco+.22*solta,0,.14*q-.20*eco-.40*solta);
  topo.rotation.set(.08*q,0,.07*eco+.08*solta);
  gemas.forEach((gema,i)=>{
   const f=voo?Math.sin(a-i*TAU/3):0,pulso=Math.abs(toques[i]);
   gema.rotation.set(.18*f+.31*pulso+.38*solta,0,.12*f+.27*pulso-.21*solta);
   gema.scale.setScalar(1+.06*f+.19*pulso);
  });
  emissivos.forEach((map,i)=>{const pulso=i<3?Math.abs(toques[i]):Math.abs(eco);for(const [m,base] of map)m.emissiveIntensity=base*(1+.65*concentra+2.2*pulso)*(1-solta);});
  if(morte){g.updateWorldMatrix(true,true);const falta=g.getWorldPosition(v).y+.02-b.setFromObject(corpo,true).min.y;corpo.position.y+=Math.max(falta,0)+Math.min(falta,0)*solta;}
 };
}
