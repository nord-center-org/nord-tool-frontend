import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_BAIACU={Caminhada:1.05,Ataque:1.7,Morte:1.8} as const;
export function controlarBaiacu(g:Group){
 const p=(n:string)=>g.getObjectByName("forja:baiacu:"+n)!,corpo=p("corpo"),casco=p("casco"),cauda=p("cauda"),aneis=Array.from({length:5},(_,i)=>p("anel:"+i)),nad=[p("nadadeira:-1"),p("nadadeira:1")];
 if(!corpo||!casco||!cauda||!aneis.every(Boolean)||!nad.every(Boolean))return;
 const base=corpo.position.clone(),b=new Box3(),luzes:MeshStandardMaterial[]=[];
 casco.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});
 const ints=luzes.map(o=>o.emissiveIntensity),origAn=aneis.map(o=>o.position.clone()),origNad=nad.map(o=>o.position.clone()),origCauda=cauda.position.clone();
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_BAIACU.Caminhada,voo=mov==="Caminhada"||mov==="Voo",at=mov==="Ataque",d=mov==="Morte",queda=d?MathUtils.smoothstep(t,.16,1.55):0;
 const inflar=at?MathUtils.smoothstep(t,0,.58)*(1-MathUtils.smoothstep(t,.92,1.6)):0,investir=at?MathUtils.smoothstep(t,.58,.76)*(1-MathUtils.smoothstep(t,.88,1.6)):0,exp=1+.22*inflar-.13*queda;
 corpo.position.copy(base);corpo.position.z+=.29*investir;corpo.position.y+=voo?.052*Math.sin(f):.12*inflar;
 corpo.rotation.set(-.12*investir,voo?.13*Math.sin(f):0,1.52*queda);casco.scale.setScalar(exp);
 aneis.forEach((o,i)=>{o.position.copy(origAn[i]).multiplyScalar(exp);o.scale.setScalar(exp);});
 nad.forEach((o,i)=>{o.position.copy(origNad[i]).multiplyScalar(exp);o.rotation.set(0,(i?1:-1)*(.75*queda+(voo?.60*Math.sin(f*2+i*.65):.38*inflar)),(i?1:-1)*(.22*queda+.24*investir));});
 cauda.position.copy(origCauda).multiplyScalar(exp);cauda.rotation.y=voo?.65*Math.sin(f-.9):.48*investir+.25*queda;
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+inflar*.5)*(1-queda));
 if(d){g.updateWorldMatrix(true,true);corpo.position.y+=MathUtils.smoothstep(t,.12,1.55)*(.025-b.setFromObject(g,true).min.y);}
 };
}
