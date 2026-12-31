import {Box3,MathUtils,Mesh,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_MOREIA={Caminhada:1.45,Ataque:1.36,Morte:1.91} as const;
export function controlarMoreia(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:moreia:"+n)!;
 const base=p("base"),pele=p("pele"),cab=p("cabeca"),mand=p("mandibula");
 if(!base||!(pele instanceof Mesh)||!cab||!mand)return;
 const geo=pele.geometry,pos=geo.getAttribute("position"),orig=Float32Array.from(pos.array),b=new Box3(),piso=b.setFromObject(g,true).min.y;
 const origem=base.position.clone(),c0=cab.position.clone(),v=new Vector3(),eixo=new Vector3(1,0,0),eixoZ=new Vector3(0,0,1),pivo=new Vector3(0,.58,.20);
 return(mov:MovimentoMob|undefined,t=0)=>{
  const f=t*2*Math.PI/TEMPOS_MOREIA.Caminhada,w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte";
  const rec=a?MathUtils.smoothstep(t,0,.43)*(1-MathUtils.smoothstep(t,.43,.62)):0;
  const bote=a?MathUtils.smoothstep(t,.43,.64)*(1-MathUtils.smoothstep(t,.76,1.36)):0;
  const d=m?MathUtils.smoothstep(t,.13,1.68):0;
  const x=(w?.11*Math.sin(f):0)-.32*rec+.38*bote+.73*d,z=w?.13*Math.cos(f):-.12*rec+.20*d;
  base.position.copy(origem);base.position.z+=.12*bote;base.rotation.set(0,0,w?.023*Math.sin(f):0);
  for(let i=0;i<pos.count;i++){
   const j=i*3,fator=MathUtils.smoothstep(orig[j+1],.60,1.25);
   v.set(orig[j],orig[j+1],orig[j+2]).sub(pivo).applyAxisAngle(eixo,x*fator).applyAxisAngle(eixoZ,z*fator).add(pivo);
   pos.setXYZ(i,v.x,v.y,v.z);
  }
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
  cab.position.copy(c0).sub(pivo).applyAxisAngle(eixo,x).applyAxisAngle(eixoZ,z).add(pivo);
  cab.rotation.set(x,0,z,"ZYX");mand.rotation.x=.42*rec+.58*bote*(1-MathUtils.smoothstep(t,.59,.74))+.24*d;
  if(mov)base.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
