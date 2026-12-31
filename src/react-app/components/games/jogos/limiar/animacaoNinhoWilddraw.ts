import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_NINHO={Caminhada:1.15,Ataque:1.66,Morte:1.85} as const;
export function controlarNinho(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:ninho:"+n)!,corpo=p("corpo"),casca=p("casca"),raizes=Array.from({length:5},(_,i)=>p("raiz:"+i)),orificios=Array.from({length:4},(_,i)=>p("orificio:"+i));
 if(!corpo||!casca||!raizes.every(Boolean)||!orificios.every(Boolean))return;
 const luzes:MeshStandardMaterial[]=[];casca.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});
 const ints=luzes.map(o=>o.emissiveIntensity),b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=raizes.map(o=>[o.position.y,b.setFromObject(o,true).min.y]);
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_NINHO.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte",cair=d?MathUtils.smoothstep(t,.15,1.4):0;
 const inflar=at?MathUtils.smoothstep(t,0,.47)*(1-MathUtils.smoothstep(t,.52,1.22)):0,assobio=at?MathUtils.smoothstep(t,.47,.61)*(1-MathUtils.smoothstep(t,.9,1.66)):0;
 corpo.position.copy(orig);corpo.rotation.set(.05*inflar,0,1.47*cair+(m?.05*Math.sin(f):0));
 casca.scale.set(1+.09*inflar,1-.08*inflar-.12*cair,1+.07*inflar);casca.rotation.x=-.09*assobio;
 orificios.forEach((o,i)=>{const pulso=assobio*(.5+.5*Math.sin(t*22-i*.8));o.scale.set(1+.12*pulso,1+.12*pulso,1);});
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+1.8*assobio)*(1-cair));
 raizes.forEach((o,i)=>{const fase=f+i*2*Math.PI/5,lift=m?.095*Math.max(0,Math.sin(fase))**2:0,a=i*2*Math.PI/5;o.position.y=alt[i][0];o.rotation.set(Math.sin(a)*(.36*cair-lift),m?.13*Math.cos(fase):0,-Math.cos(a)*(.36*cair-lift));if(m||at)o.position.y+=alt[i][1]+lift-b.setFromObject(o,true).min.y;});
 if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
