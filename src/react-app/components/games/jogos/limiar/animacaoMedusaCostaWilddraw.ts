import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_MEDUSA_COSTA={Caminhada:1.52,Ataque:1.68,Morte:2.1} as const;
export function controlarMedusaCosta(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:medusa:"+n)!;
 const corpo=p("corpo"),luz=p("luz"),boias=[0,2,4,6,8].map(i=>({i,o:p("boia:"+i)})),tent=Array.from({length:10},(_,i)=>p("tentaculo:"+i));
 if(!corpo||!(luz instanceof Mesh)||!(luz.material instanceof MeshStandardMaterial)||boias.some(b=>!b.o)||tent.some(x=>!(x instanceof Mesh)))return;
 luz.material=luz.material.clone();const mat=luz.material,em=mat.emissiveIntensity;
 const malhas=tent.map(o=>{const geo=(o as Mesh).geometry,pos=geo.getAttribute("position");const mesh=o as Mesh;const mat=(mesh.material as MeshStandardMaterial).clone();mesh.material=mat;return {geo,pos,mat,em:mat.emissiveIntensity,orig:Float32Array.from(pos.array)};});
 const box=new Box3(),base=corpo.position.clone();
 return(mov:MovimentoMob|undefined,t=0)=>{
  const w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte",f=t*2*Math.PI/TEMPOS_MEDUSA_COSTA.Caminhada;
  const carga=a?MathUtils.smoothstep(t,0,.54)*(1-MathUtils.smoothstep(t,.54,.85)):0;
  const pulso=a?MathUtils.smoothstep(t,.54,.80)*(1-MathUtils.smoothstep(t,1.02,1.68)):0;
  const d=m?MathUtils.smoothstep(t,.10,1.85):0;
  const pulsar=w?Math.sin(f):0;
  corpo.position.copy(base);corpo.position.y+=(w?.09*Math.sin(f):.14*pulso);
  corpo.scale.set(1+.06*pulsar-.09*carga+.14*pulso+.13*d,1-.10*pulsar+.12*carga-.14*pulso-.44*d,1+.06*pulsar-.09*carga+.14*pulso+.13*d);
  corpo.rotation.set(w?.045*Math.cos(f):.18*d,0,w?.052*Math.sin(f):-.19*d);
  mat.emissiveIntensity=em*(1+.35*pulsar+1.1*carga+2.8*pulso)*(1-d);
  for(const {i,o} of boias){
   const fase=f-i*.45,balanco=w?.16*Math.sin(fase):.20*pulso-.19*d;
   o.rotation.set(Math.sin(i*Math.PI/5)*balanco,0,Math.cos(i*Math.PI/5)*balanco);
  }
  for(const [i,{geo,pos,orig,mat,em}] of malhas.entries()){
   const ang=i*Math.PI/5,c=Math.cos(ang),s=Math.sin(ang);
   for(let j=0;j<pos.count;j++){
    const k=j*3,h=MathUtils.smoothstep(1.42-orig[k+1],0,.95),onda=w?.14*Math.sin(f-i*.51-h*2.1):0;
    const r=h*(onda+.18*pulso-.10*carga+.42*d);
    pos.setXYZ(j,orig[k]+r*c,orig[k+1]+h*(.10*pulso+.76*d),orig[k+2]+r*s);
   }
   mat.emissiveIntensity=em*(1-d);pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
  }
  if(m)corpo.position.y+=d*(.02-box.setFromObject(g,true).min.y);
 };
}
