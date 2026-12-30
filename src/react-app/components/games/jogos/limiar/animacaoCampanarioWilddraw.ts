import {Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_CAMPANARIO={Caminhada:2.12,Ataque:2.75,Morte:3.18} as const;
export function controlarCampanario(g:Group){
 const p=(n:string)=>g.getObjectByName("campanario-andante:"+n),corpo=p("corpo"),rosto=p("rosto"),torre=p("torre"),sino=p("sino");
 const pernas=[-1,1].flatMap(l=>[-.36,.34].map(z=>({l,z,perna:p("perna:"+l+":"+z)!,canela:p("canela:"+l+":"+z)!,pe:p("pe:"+l+":"+z)!})));
 const folhas=[-1,1].flatMap(l=>Array.from({length:4},(_,i)=>({l,i,o:p("folha:"+l+":"+i)!})));
 if(!corpo||!rosto||!torre||!sino||pernas.some(o=>!o.perna||!o.canela||!o.pe)||folhas.some(f=>!f.o))return undefined;
 const luz=new Map<MeshStandardMaterial,number>();for(const parte of [rosto,sino])parte.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0)luz.set(o.material,o.material.emissiveIntensity);});
 const base=corpo.position.clone(),b=new Box3(),v=new Vector3(),min=()=>{g.updateWorldMatrix(true,true);return b.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;},piso=min();
 return(mov:MovimentoMob|undefined,t=0)=>{
  t=Math.max(0,t);const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
  const a=anda?t*TAU/TEMPOS_CAMPANARIO.Caminhada:0,q=Math.sin(a);
  const ergue=ataca?s(t,.07,.75)*(1-s(t,.83,1.06)):0,impacto=ataca?s(t,.75,1.06)*(1-s(t,1.15,2.53)):0;
  const badalada=ataca?Math.sin((t-1.02)*11)*s(t,1.02,1.15)*(1-s(t,1.63,2.53)):0;
  const quebra=morre?s(t,.18,1.02):0,cai=morre?s(t,.86,2.94):0;
  corpo.position.set(base.x+.035*q+.26*cai,base.y+(anda?.045*Math.sin(2*a):0)+.115*ergue-.06*impacto-.34*quebra,base.z-.09*ergue+.16*impacto);
  corpo.rotation.set(.035*q-.13*ergue+.18*impacto+.12*quebra,.04*q,.042*q-1.42*cai);
  rosto.rotation.set(-.08*q-.12*ergue+.19*impacto+.24*quebra,0,.14*cai);
  torre.rotation.set(.035*(anda?Math.sin(a-.55):0)-.11*ergue+.12*impacto+.09*badalada,.05*q,.06*q+.15*badalada-.10*cai);
  sino.rotation.set(.22*(anda?Math.sin(a-.72):0)+.58*ergue-.66*impacto+.44*badalada,.05*q,.13*q+.21*badalada-.28*cai);
  for(const {l,z,perna,canela,pe} of pernas){
   const f=a+((l>0)===(z>0)?0:Math.PI),passo=anda?Math.sin(f):0,lev=anda?Math.max(0,Math.cos(f)):0;
   perna.rotation.set(.25*passo+.17*ergue-.22*impacto+.39*quebra,0,l*(.08*lev-.13*ergue+.24*impacto-1.02*cai));
   canela.rotation.x=-.52*lev-.20*ergue+.09*impacto-.88*quebra;canela.rotation.z=-l*.46*cai;
   pe.rotation.set(-.31*passo+.22*lev,.07*passo,-l*.14*cai);
  }
  for(const {l,i,o} of folhas){const atraso=anda?Math.sin(a-i*.26):0;o.rotation.set(.06*atraso+.12*impacto+.13*cai,0,l*(.09*atraso+.12*badalada-.24*cai));}
  for(const [m,intensidade] of luz)m.emissiveIntensity=intensidade*(1+.9*ergue+1.2*Math.abs(badalada))*(1-cai);
  corpo.position.y+=piso-min();
 };
}
