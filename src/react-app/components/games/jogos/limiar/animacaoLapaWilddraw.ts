import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_LAPA={Caminhada:1.47,Ataque:1.8,Morte:1.9} as const;
export function controlarLapa(g:Group){
 const p=(n:string)=>g.getObjectByName("forja:lapa:"+n)!,c=p("corpo"),pe=p("pe"),casca=p("casca"),registro=p("registro"),olhos=p("olhos");
 if(!c||!pe||!casca||!registro||!olhos)return;
 const b=new Box3(),piso=b.setFromObject(g,true).min.y,orig=c.position.clone(),val=registro.position.clone(),oc=olhos.position.clone(),pc=casca.position.clone(),luzes:MeshStandardMaterial[]=[];
 olhos.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});
 const ints=luzes.map(o=>o.emissiveIntensity);
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_LAPA.Caminhada,m=mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.22,1.6):0;
 const retra=a?MathUtils.smoothstep(t,0,.52)*(1-MathUtils.smoothstep(t,.63,.87)):0,bote=a?MathUtils.smoothstep(t,.59,.81)*(1-MathUtils.smoothstep(t,.91,1.72)):0;
 c.position.copy(orig);c.rotation.set(-.13*bote,0,1.37*q);
 pe.scale.set(1+(m?.08*Math.sin(f):0)+.09*retra,1+(m?.08*Math.cos(f):0)-.16*q,1+(m?.16*Math.sin(f-.55):0)+.20*bote-.12*retra);
 casca.position.copy(pc);casca.position.z+=m?.05*Math.sin(f-1):-.075*retra+.09*bote;
 registro.position.copy(val);registro.position.z+=casca.position.z-pc.z;registro.rotation.y=(m?.20*Math.sin(f):0)+2.6*retra+3.14*bote;
 olhos.position.copy(oc);olhos.position.z+=m?.09*Math.sin(f-.55):.16*bote-.16*retra-.071*q;
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+bote*.6)*(1-q));c.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
