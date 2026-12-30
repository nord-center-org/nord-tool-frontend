import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_ENGUIA={Caminhada:1.33,Ataque:1.58,Morte:2.1} as const;
export function controlarEnguia(g:Group){
 const p=(n:string)=>g.getObjectByName("forja:enguia:"+n)!,c=p("corpo"),pele=p("pele"),cab=p("cabeca"),cauda=p("cauda"),iso=Array.from({length:12},(_,i)=>p("isolador:"+(i+1)));
 if(!c||!(pele instanceof Mesh)||!cab||!cauda||!iso.every(Boolean))return;
 const geo=pele.geometry,pos=geo.getAttribute("position"),orig=Float32Array.from(pos.array),b=new Box3(),base=c.position.clone(),partes=[...iso,cab,cauda],origPartes=partes.map(o=>o.position.clone()),luzes:MeshStandardMaterial[]=[];
 cab.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});const ints=luzes.map(o=>o.emissiveIntensity);
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_ENGUIA.Caminhada,nado=mov==="Voo"||mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.15,1.77):0;
 const rec=at?MathUtils.smoothstep(t,0,.52)*(1-MathUtils.smoothstep(t,.52,.76)):0,bote=at?MathUtils.smoothstep(t,.52,.76)*(1-MathUtils.smoothstep(t,.86,1.58)):0;
 const dx=(z:number)=>{const u=MathUtils.clamp((z+1.08)/2.05,0,1);return (nado?.18*Math.sin(f-u*5.4):0)+.22*Math.sin(u*5.2)*rec-.32*u*bote-.16*Math.sin(u*5.2)*q;};
 const dy=(z:number)=>{const u=MathUtils.clamp((z+1.08)/2.05,0,1);return (nado?.045*Math.sin(f-u*4.7):0)+.14*u*rec-.14*u*bote-.30*u*q;};
 c.position.copy(base);c.position.z+=.32*bote;c.rotation.set(0,0,3.02*q);
 for(let i=0;i<pos.count;i++){const j=i*3,z=orig[j+2];pos.setXYZ(i,orig[j]+dx(z),orig[j+1]+dy(z),z);}
 pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 partes.forEach((o,i)=>{const q=origPartes[i];o.position.copy(q);o.position.x+=dx(q.z);o.position.y+=dy(q.z);o.rotation.y=Math.atan2(dx(q.z+.02)-dx(q.z-.02),.04);o.rotation.x=-Math.atan2(dy(q.z+.02)-dy(q.z-.02),.04);o.rotation.z=i<12?1.25*(d?MathUtils.smoothstep(t,.15,1.77):0):0;});
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+2.4*rec+.8*bote)*(1-q));
 if(d)c.position.y+=MathUtils.smoothstep(t,.18,1.8)*(.025-b.setFromObject(g,true).min.y);
 };
}
