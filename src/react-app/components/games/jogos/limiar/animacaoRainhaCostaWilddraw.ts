import {Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_RAINHA_COSTA={Caminhada:1.62,Ataque:2.28,Morte:2.65} as const;
export function controlarRainhaCosta(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:rainha:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),gema=p("gema"),tent=Array.from({length:6},(_,i)=>({i,o:p("tentaculo:"+i),eixo:new Vector3(-Math.sin((i+.5)*Math.PI/3),0,Math.cos((i+.5)*Math.PI/3))})),velas=[-1,1].flatMap(s=>[0,1,2,3].map(i=>({s,i,o:p("vela:"+s+":"+i)}))),barba=[0,1,2,3,4].map(i=>p("barba:"+i));
 if(!corpo||!cab||!(gema instanceof Mesh)||!(gema.material instanceof MeshStandardMaterial)||tent.some(x=>!x.o)||velas.some(x=>!x.o)||!barba.every(Boolean))return;
 const luzes:MeshStandardMaterial[]=[];cab.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0&&o.material.emissive.getHex()!==0){o.material=o.material.clone();luzes.push(o.material);}});
 const em=luzes.map(m=>m.emissiveIntensity),b=new Box3(),piso=b.setFromObject(g,true).min.y,base=corpo.position.clone();
 return(mov:MovimentoMob|undefined,t=0)=>{
  const w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte",f=t*2*Math.PI/TEMPOS_RAINHA_COSTA.Caminhada;
  const prep=a?MathUtils.smoothstep(t,0,.67)*(1-MathUtils.smoothstep(t,.67,.94)):0;
  const choque=a?MathUtils.smoothstep(t,.67,.94)*(1-MathUtils.smoothstep(t,1.17,2.28)):0;
  const d=m?MathUtils.smoothstep(t,.26,2.35):0;
  corpo.position.copy(base);corpo.rotation.set(-.08*prep+.12*choque+.10*d,0,w?.043*Math.sin(f):-.18*d);
  cab.rotation.set(-.20*prep+.20*choque+.35*d,0,.14*d);
  for(const {i,o,eixo} of tent){
   const fase=f+i*Math.PI,lev=w?.17*Math.max(0,Math.sin(fase))**2:0;
   const atraso=(i%3)*.21,k=t-.68-atraso;
   const batida=a?MathUtils.smoothstep(k,0,.22)*(1-MathUtils.smoothstep(k,.32,.85)):0;
   o.quaternion.setFromAxisAngle(eixo,lev+.21*prep-.14*batida+.72*d);
   o.rotateY(w?.05*Math.cos(fase):.09*batida);
  }
  velas.forEach(({s,i,o})=>{o.rotation.x=(w?.13*Math.sin(f-i*.58):0)+.12*prep-.22*choque+.36*d;o.rotation.z=s*(w?.06*Math.cos(f-i*.48):0);});
  barba.forEach((o,i)=>{o.rotation.x=(w?.08*Math.sin(f-i*.36):0)-.20*prep+.32*choque+.38*d;});
  luzes.forEach((mt,i)=>{mt.emissiveIntensity=em[i]*(1+2.4*choque+.6*prep)*(1-d);});
  if(mov)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
