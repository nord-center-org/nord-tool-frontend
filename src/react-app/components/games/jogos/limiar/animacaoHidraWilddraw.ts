import {Box3,MathUtils,Mesh,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_HIDRA={Caminhada:1.58,Ataque:2.88,Morte:2.93} as const;
export function controlarHidra(g:Group){
 const p=(n:string)=>g.getObjectByName("hidra-juncos:"+n),corpo=p("corpo"),cauda=p("cauda");
 const cabecas=[0,1,2].map(i=>({i,pescoco:p("pescoco:"+i)!,nuca:p("nuca:"+i)!,cabeca:p("cabeca:"+i)!,boca:p("mandibula:"+i)!}));
 const pernas=[-1,1].flatMap(l=>[-.45,.216].map(z=>({l,z,perna:p("perna:"+l+":"+z)!,canela:p("canela:"+l+":"+z)!,pe:p("pe:"+l+":"+z)!})));
 if(!corpo||!(cauda instanceof Mesh)||cabecas.some(o=>!o.pescoco||!o.nuca||!o.cabeca||!o.boca)||pernas.some(o=>!o.perna||!o.canela||!o.pe))return undefined;
 const pos=cauda.geometry.getAttribute("position"),orig=Float32Array.from(pos.array),base=corpo.position.clone();
 const b=new Box3(),v=new Vector3(),min=()=>{g.updateWorldMatrix(true,true);return b.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;},piso=min();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
  const a=anda?t*TAU/TEMPOS_HIDRA.Caminhada:0,q=Math.sin(a);
  const prepara=ataca?s(t,.04,.40)*(1-s(t,.49,.76)):0,investe=ataca?s(t,.45,.72)*(1-s(t,1.80,2.70)):0;
  const baixa=morre?s(t,.13,.84):0,cai=morre?s(t,.63,2.73):0;
  corpo.position.set(base.x+.033*q,base.y+(anda?.03*Math.sin(2*a):0)-.035*prepara+.03*investe-.28*baixa,base.z-.06*prepara+.16*investe);
  corpo.rotation.set(.035*q-.09*prepara+.11*investe-.015*cai,.049*q,.036*q-.17*cai);
  for(const {i,pescoco,nuca,cabeca,boca} of cabecas){
   const f=anda?Math.sin(a-i*.9):0,atraso=i*.43,u=t-atraso;
   const arma=ataca?s(u,.08,.52)*(1-s(u,.56,.75)):0,bote=ataca?s(u,.53,.75)*(1-s(u,.82,1.22)):0;
   const m=morre?s(t,.30+i*.19,2.45+i*.15):0;
   pescoco.rotation.set(.09*f-.39*arma+.78*bote+1.16*m,.10*f,.11*f+(i-1)*.38*m);
   nuca.rotation.set(-.12*f-.26*arma+.26*bote+.12*m,0,(i-1)*.10*m);
   cabeca.rotation.set(.04*f+.35*arma-.54*bote-.99*m,0,.12*m);
   boca.rotation.x=.46*arma+.14*bote+.05*m;
  }
  for(const {l,z,perna,canela,pe} of pernas){
   const f=a+((l>0)===(z>0)?0:Math.PI),passo=anda?Math.sin(f):0,lev=anda?Math.max(0,Math.cos(f)):0;
   perna.rotation.set(.33*passo+.18*prepara-.21*investe+.32*baixa,0,l*(.10*lev+.86*cai));
   canela.rotation.x=-.62*lev+.16*investe-.32*baixa;
   pe.rotation.set(-.24*passo,.06*passo,-l*.46*cai);
  }
  for(let i=0;i<pos.count;i++){
   const x=orig[3*i],y=orig[3*i+1],z=orig[3*i+2],u=MathUtils.clamp((-.559-z)/.53,0,1);
   pos.setXYZ(i,x+.12*u*u*(anda?Math.sin(a-u*2.8):0)+.14*u*u*investe,y+.27*u*cai,z+.035*u*u*q);
  }
  pos.needsUpdate=true;cauda.geometry.computeVertexNormals();cauda.geometry.computeBoundingBox();cauda.geometry.computeBoundingSphere();
  corpo.position.y+=piso-min();
 };
}
