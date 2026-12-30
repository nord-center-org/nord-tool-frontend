import {Box3,MathUtils,Mesh,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_BROCA={Caminhada:1.08,Ataque:1.52,Morte:1.83} as const;
export function controlarBroca(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:broca:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),esp=p("espiral"),pele=p("pele") as Mesh,aneis=Array.from({length:10},(_,i)=>p("anel:"+i)),patins=[-1,1].map(s=>p("patim:"+s));
 if(!corpo||!cab||!esp||!pele||!aneis.every(Boolean)||!patins.every(Boolean))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y;
 const pos=pele.geometry.attributes.position,verts=Float32Array.from(pos.array),bases=aneis.map(o=>o.position.clone()),baseCab=cab.position.clone(),baseP=patins.map(o=>o.position.clone());
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_BROCA.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const rec=at?MathUtils.smoothstep(t,0,.36)*(1-MathUtils.smoothstep(t,.38,.58)):0,furar=at?MathUtils.smoothstep(t,.35,.60)*(1-MathUtils.smoothstep(t,1.05,1.52)):0,cair=d?MathUtils.smoothstep(t,.15,1.43):0;
   const dx=(z:number)=>m?.10*Math.sin(f-z*4)*(1-.18*Math.abs(z)):.12*rec*Math.sin(z*3);
   const dz=(z:number)=>-.13*rec*(z+1.1)+.10*furar*(z+1.1);
   corpo.position.copy(orig);corpo.rotation.set(0,0,1.26*cair);
   for(let i=0;i<pos.count;i++){const x=verts[i*3],y=verts[i*3+1],z=verts[i*3+2];pos.setXYZ(i,x+dx(z),y,z+dz(z));}
   pos.needsUpdate=true;pele.geometry.computeVertexNormals();pele.geometry.computeBoundingBox();pele.geometry.computeBoundingSphere();
   aneis.forEach((o,i)=>{o.position.copy(bases[i]);o.position.x+=dx(bases[i].z);o.position.z+=dz(bases[i].z);});
   cab.position.copy(baseCab);cab.position.x+=dx(.64);cab.position.z+=dz(.64);cab.rotation.x=.10*rec-.08*furar;
   esp.rotation.z=at?Math.PI*8*MathUtils.smoothstep(t,0,1.52):m?f*.5:0;
   patins.forEach((o,i)=>{o.position.copy(baseP[i]);o.rotation.x=m?.18*Math.cos(f+i*Math.PI):0;});
   if(m||at||d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
