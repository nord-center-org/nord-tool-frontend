import {Box3,MathUtils,Mesh,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_JACARE={Caminhada:1.36,Ataque:1.84,Morte:2.28} as const;
export function controlarJacare(g:Group){
 const p=(n:string)=>g.getObjectByName("jacare-tronco:"+n);
 const corpo=p("corpo"),cranio=p("cranio"),mandibula=p("mandibula"),cauda=p("cauda");
 const pernas=[-1,1].flatMap(l=>[-.48,.32].map(z=>({l,z,perna:p("perna:"+l+":"+z)!,pe:p("pe:"+l+":"+z)!})));
 if(!corpo||!cranio||!mandibula||!(cauda instanceof Mesh)||pernas.some(o=>!o.perna||!o.pe))return undefined;
 const pos=cauda.geometry.getAttribute("position"),orig=Float32Array.from(pos.array),base=corpo.position.clone();
 const box=new Box3(),v=new Vector3(),min=()=>{g.updateWorldMatrix(true,true);return box.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;};
 const piso=min();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);
  const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
  const a=anda?t*TAU/TEMPOS_JACARE.Caminhada:0,q=Math.sin(a);
  const arma=ataca?s(t,.08,.54)*(1-s(t,.62,.8)):0,bote=ataca?s(t,.55,.79)*(1-s(t,.86,1.57)):0;
  const abre=ataca?s(t,.17,.59)*(1-s(t,.68,.79)):0;
  const cai=morre?s(t,.34,2.05):0,tranco=morre?Math.sin(t*20)*s(t,.04,.24)*(1-s(t,.44,.98)):0;
  corpo.position.set(base.x+.025*q+.02*tranco,base.y+(anda?.014*Math.cos(2*a):0)-.04*arma+.025*bote-.18*cai,base.z-.10*arma+.21*bote);
  corpo.rotation.set(.022*q-.09*arma+.10*bote-.025*cai,.06*q,.045*q-.10*cai);
  cranio.rotation.set(-.035*q-.19*arma+.13*bote-.12*cai,.09*q+.10*tranco,.15*cai);
  mandibula.rotation.x=.61*abre+.09*bote+.08*cai;
  for(const {l,z,perna,pe} of pernas){
   const f=a+((l>0)===(z>0)?0:Math.PI),passo=anda?Math.sin(f):0,lev=anda?Math.max(0,Math.cos(f)):0;
   perna.rotation.set(.38*passo-.22*arma+.24*bote+.04*cai,l*.08*passo,l*(-.21*lev+.16*arma+.88*cai));
   pe.rotation.set(-.23*passo-.15*lev,0,-l*.52*cai);
  }
  for(let i=0;i<pos.count;i++){
   const x=orig[3*i],y=orig[3*i+1],z=orig[3*i+2],u=MathUtils.clamp((-.635-z)/1.085,0,1);
   pos.setXYZ(i,x+.19*u*u*Math.sin(a-u*2.8)*(anda?1:0)+.16*u*u*bote+.06*u*u*tranco+.23*u*u*cai,y+.035*u*u*q-.035*u*u*cai,z+.08*u*u*arma);
  }
  pos.needsUpdate=true;cauda.geometry.computeVertexNormals();cauda.geometry.computeBoundingBox();cauda.geometry.computeBoundingSphere();
  corpo.position.y+=piso-min();
 };
}
