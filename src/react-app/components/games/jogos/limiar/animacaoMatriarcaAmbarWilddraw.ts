import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_MATRIARCA_AMBAR={Caminhada:1.45,Ataque:2.2,Morte:2.55} as const;
export function controlarMatriarcaAmbar(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:matriarca:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,presa:p("presa:"+s),pernas:[0,1,2].map(i=>({p:p("perna:"+s+":"+i),d:p("distal:"+s+":"+i)}))}));
 if(!corpo||!cab||lados.some(l=>!l.presa||l.pernas.some(o=>!o.p||!o.d)))return;
 const luzes:MeshStandardMaterial[]=[];cab.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});
 const intensidades=luzes.map(o=>o.emissiveIntensity),b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=lados.map(l=>l.pernas.map(({p})=>[p.position.y,b.setFromObject(p,true).min.y]));
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_MATRIARCA_AMBAR.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const rec=at?MathUtils.smoothstep(t,0,.54)*(1-MathUtils.smoothstep(t,.58,.81)):0;
   const bote=at?MathUtils.smoothstep(t,.58,.83)*(1-MathUtils.smoothstep(t,1.04,1.46)):0;
   const esmagar=at?MathUtils.smoothstep(t,1.18,1.48)*(1-MathUtils.smoothstep(t,1.7,2.2)):0;
   const cair=d?MathUtils.smoothstep(t,.20,2.02):0;
   corpo.position.copy(orig);corpo.position.z+=-.16*rec+.22*bote+.05*esmagar;corpo.rotation.set(-.14*rec+.15*bote+.10*esmagar+.15*cair,0,m?.035*Math.sin(f):0);
   cab.rotation.set(-.18*rec+.30*bote+.23*esmagar+.43*cair,0,0);
   luzes.forEach((o,i)=>o.emissiveIntensity=(intensidades[i]+1.8*(rec+esmagar))*(1-cair));
   lados.forEach((l,i)=>{
     l.presa.rotation.y=l.s*(.34*rec-.43*bote-.17*esmagar);
     l.pernas.forEach(({p,d},j)=>{
       const fase=f+(i+j)*Math.PI+j*.19,lift=m?Math.max(0,Math.sin(fase)):0;
       p.position.y=alt[i][j][0];p.rotation.set(0,m?l.s*.16*Math.cos(fase):l.s*.04*bote,l.s*(.13*lift+.34*cair+.14*rec-.09*esmagar));
       d.rotation.set(0,0,l.s*(-.27*lift+.85*cair-.14*rec));
       if(m||at)p.position.y+=alt[i][j][1]+.17*lift**2-b.setFromObject(p,true).min.y;
     });
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
