import {Box3,MathUtils,Mesh,MeshStandardMaterial,SphereGeometry,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_INCENSARIO={Caminhada:1.66,Ataque:2.15,Morte:2.2} as const;
export function controlarIncensario(g:Group){const p=(n:string)=>g.getObjectByName("cinza:incensario:"+n)!,c=p("corpo"),ls=Array.from({length:9},(_,i)=>p("argola:"+Math.floor(i/3)+":"+i%3));if(!c||!ls.every(Boolean))return;
 const b=new Box3(),base=c.position.clone(),luzes:MeshStandardMaterial[]=[];c.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});const ints=luzes.map(o=>o.emissiveIntensity);
 const geo=new SphereGeometry(.038,7,4),cinzas=Array.from({length:12},(_,i)=>{const m=new Mesh(geo,new MeshStandardMaterial({color:i%3===0?"#efa064":"#8e7770",transparent:true,opacity:0,depthWrite:false}));m.name="cinza:incensario:particula:"+i;m.visible=false;g.add(m);return m;});
 return(mov:MovimentoMob|undefined,t=0)=>{const f=t*2*Math.PI/TEMPOS_INCENSARIO.Caminhada,m=mov==="Voo"||mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.12,1.92):0,arm=a?MathUtils.smoothstep(t,0,.64)*(1-MathUtils.smoothstep(t,.64,.91)):0,exp=a?MathUtils.smoothstep(t,.64,.88)*(1-MathUtils.smoothstep(t,1.12,2.15)):0;
 c.position.copy(base);c.position.y+=m?.084*Math.sin(f):.13*arm;c.rotation.set((m?.12*Math.sin(f-.4):0)-.32*arm+.26*exp,0,1.38*q+(m?.20*Math.cos(f):0));ls.forEach((o,i)=>{o.rotation.x=(m?.32*Math.sin(f-i*.5):0)+.37*exp+.30*q;o.rotation.z=.19*Math.cos(f-i*.7)*(m?1:exp);});luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+3.4*arm+1.4*exp)*(1-q));
 cinzas.forEach((o,i)=>{const u=MathUtils.clamp((t-.66-i*.027)/.88,0,1),active=a&&t>.66+i*.027&&u<1;o.visible=active;o.material.opacity=active?Math.sin(Math.PI*u)*.83:0;o.position.set(.21*Math.sin(i*2.4)*u,1.19+.30*u+.12*Math.sin(i)*u,.43+1.12*u);o.scale.setScalar(1+2.2*u);});
 if(d)c.position.y+=MathUtils.smoothstep(t,.12,1.92)*(.025-b.setFromObject(c,true).min.y);
 };
}
