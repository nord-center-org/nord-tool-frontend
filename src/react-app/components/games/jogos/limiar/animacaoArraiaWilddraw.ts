import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_ARRAIA={Caminhada:1.4,Ataque:1.9,Morte:2.15} as const;
export function controlarArraia(g:Group){const p=(n:string)=>g.getObjectByName("forja:arraia:"+n)!,c=p("corpo"),cauda=p("cauda"),ls=[-1,1].map(s=>({s,asa:p("asa:"+s),b:p("bocal:"+s)}));if(!c||!cauda||!ls.every(o=>o.asa&&o.b))return;
 const b=new Box3(),base=c.position.clone(),luzes:MeshStandardMaterial[][]=ls.map(({b})=>{const l:MeshStandardMaterial[]=[];b.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();l.push(o.material);}});return l;}),ints=luzes.map(l=>l.map(o=>o.emissiveIntensity));
 const olhos:MeshStandardMaterial[]=[];c.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0&&!luzes.some(l=>l.includes(o.material as MeshStandardMaterial))){o.material=o.material.clone();olhos.push(o.material);}});const olhosInt=olhos.map(o=>o.emissiveIntensity);
 return(mov:MovimentoMob|undefined,t=0)=>{const f=t*2*Math.PI/TEMPOS_ARRAIA.Caminhada,m=mov==="Voo"||mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.16,1.85):0,arm=a?MathUtils.smoothstep(t,0,.58)*(1-MathUtils.smoothstep(t,1.06,1.8)):0;
 c.position.copy(base);c.position.y+=m?.08*Math.sin(f-.5):.06*arm;c.rotation.set(.12*arm,0,(m?.04*Math.sin(f):0)+.03*q);
 ls.forEach(({s,asa,b},i)=>{const jato=a?MathUtils.smoothstep(t,.60+i*.25,.75+i*.25)*(1-MathUtils.smoothstep(t,.94+i*.25,1.28+i*.25)):0;asa.rotation.z=s*((m?.36*Math.sin(f):0)+.23*arm+.32*q);asa.rotation.x=(m?.11*Math.sin(f-.6):0)-.13*arm;b.rotation.x=.18*arm-.24*jato;luzes[i].forEach((o,j)=>o.emissiveIntensity=(ints[i][j]+2.9*jato+.9*arm)*(1-q));});cauda.rotation.y=m?.30*Math.sin(f-1.1):.17*q;cauda.rotation.x=.19*q;
 olhos.forEach((o,i)=>o.emissiveIntensity=olhosInt[i]*(1-q));
 if(d)c.position.y+=MathUtils.smoothstep(t,.14,1.88)*(.025-b.setFromObject(g,true).min.y);
 };
}
