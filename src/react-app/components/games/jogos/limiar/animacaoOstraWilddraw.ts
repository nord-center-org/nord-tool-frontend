import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_OSTRA={Caminhada:1.36,Ataque:1.76,Morte:1.38} as const;
export function controlarOstra(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:ostra:"+n)!;
 const corpo=p("corpo"),valva=p("valva"),manto=p("manto"),sifoes=[0,1,2].map(i=>p("sifao:"+i)),luzes=[0,1,2].map(i=>p("luz:"+i));
 if(!corpo||!valva||!manto||!sifoes.every(Boolean)||luzes.some(o=>!(o instanceof Mesh)||!(o.material instanceof MeshStandardMaterial)))return;
 const mats=luzes.map(o=>{const mesh=o as Mesh;mesh.material=(mesh.material as MeshStandardMaterial).clone();return mesh.material as MeshStandardMaterial;});
 const em=mats.map(m=>m.emissiveIntensity),b=new Box3(),piso=b.setFromObject(g,true).min.y,base=corpo.position.clone(),m0=manto.position.clone();
 return(mov:MovimentoMob|undefined,t=0)=>{
  const w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte",f=t*2*Math.PI/TEMPOS_OSTRA.Caminhada;
  const abrir=a?MathUtils.smoothstep(t,0,.42)*(1-MathUtils.smoothstep(t,1.29,1.76)):0;
  const d=m?MathUtils.smoothstep(t,.06,1.12):0;
  corpo.position.copy(base);corpo.rotation.set(w?.085*Math.sin(f):0,0,w?.04*Math.cos(f):.11*d);
  valva.rotation.x=(w?.09*Math.sin(f):0)-.22*abrir+.51*d;
  manto.position.copy(m0);manto.position.y-=.12*d;manto.scale.set(1+.04*abrir-.15*d,1-.85*d+.08*abrir,1-.42*d);
  for(let i=0;i<3;i++){
   const k=t-(.49+i*.24),pulso=a?MathUtils.smoothstep(k,0,.11)*(1-MathUtils.smoothstep(k,.11,.27)):0;
   sifoes[i].rotation.x=.18*abrir-.48*pulso+.36*d;
   sifoes[i].scale.set(1+.10*pulso,1-.70*d+.18*pulso,1-.66*d+.22*pulso);
   mats[i].emissiveIntensity=em[i]*(1+2.8*pulso)*(1-d);
  }
  if(mov)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
