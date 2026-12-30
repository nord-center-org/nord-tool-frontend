import {Box3,MathUtils,Mesh,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_LAGARTIXA_SAL={Caminhada:.79,Ataque:1.16,Morte:1.58} as const;
export function controlarLagartixaSal(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:lagartixa:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),cauda=p("cauda") as Mesh,patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("pata:"+s+":"+i)})));
 if(!corpo||!cab||!cauda||patas.some(l=>!l.o))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]),pos=cauda.geometry.attributes.position,v=Float32Array.from(pos.array);
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_LAGARTIXA_SAL.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const rec=at?MathUtils.smoothstep(t,0,.30)*(1-MathUtils.smoothstep(t,.31,.51)):0,golpe=at?MathUtils.smoothstep(t,.30,.51)*(1-MathUtils.smoothstep(t,.66,1.16)):0,cair=d?MathUtils.smoothstep(t,.12,1.22):0;
   corpo.position.copy(orig);corpo.position.z+=-.11*rec+.19*golpe;corpo.rotation.set(-.12*rec+.12*golpe,0,2.92*cair+(m?.035*Math.sin(f):0));cab.rotation.set(.14*rec-.22*golpe,0,m?.09*Math.sin(f):0);
   for(let i=0;i<pos.count;i++){const x=v[3*i],y=v[3*i+1],z=v[3*i+2],k=Math.max(0,(-z-.57)/.58)**2;pos.setXYZ(i,x+k*((m?.13*Math.sin(f-z*5):0)+.21*rec-.26*golpe-.17*cair),y+.11*k*cair,z);}
   pos.needsUpdate=true;cauda.geometry.computeVertexNormals();cauda.geometry.computeBoundingBox();cauda.geometry.computeBoundingSphere();
   patas.forEach(({s,i,o},j)=>{const fase=f+(i+(s===1?1:0))*Math.PI,lift=m?.044*Math.max(0,Math.sin(fase))**2:0;o.position.y=alt[j][0];o.rotation.set(0,m?s*.23*Math.cos(fase):0,s*(lift-.44*cair+.11*rec));if(m||at)o.position.y+=alt[j][1]+lift-b.setFromObject(o,true).min.y;});
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
