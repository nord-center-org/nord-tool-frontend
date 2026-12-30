import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_MERGULHADOR={Caminhada:1.32,Ataque:1.72,Morte:2.0} as const;
export function controlarMergulhador(g:Group){
 const p=(n:string)=>g.getObjectByName("forja:mergulhador:"+n)!,c=p("corpo"),h=p("capacete"),lados=[-1,1].map(s=>({s,b:p("braco:"+s),co:p("cotovelo:"+s),cx:p("coxa:"+s),j:p("joelho:"+s),pe:p("pe:"+s)}));
 if(!c||!h||!lados.every(l=>l.b&&l.co&&l.cx&&l.j&&l.pe))return;const b=new Box3(),base=c.position.clone(),piso=b.setFromObject(g,true).min.y,luzes:MeshStandardMaterial[]=[];
 h.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});const ints=luzes.map(o=>o.emissiveIntensity);
 return (mov:MovimentoMob|undefined,t=0)=>{const f=t*2*Math.PI/TEMPOS_MERGULHADOR.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.28,1.65):0,k=d?MathUtils.smoothstep(t,0,.65):0;
 const arm=at?MathUtils.smoothstep(t,0,.56)*(1-MathUtils.smoothstep(t,.56,.8)):0,bat=at?MathUtils.smoothstep(t,.56,.8)*(1-MathUtils.smoothstep(t,.98,1.72)):0;
 c.position.copy(base);c.rotation.set(.17*bat-.11*arm+1.42*q,m?.045*Math.sin(f):0,m?.025*Math.sin(f):0);h.rotation.x=.12*arm-.16*bat-.24*q;
 lados.forEach(({s,b,co,cx,j,pe})=>{const fase=f+(s===1?Math.PI:0),passo=m?Math.sin(fase):0,flex=m?Math.max(0,Math.sin(fase-.45)):0;
 b.rotation.set(.27*passo-2.0*arm-1.05*bat-.25*k,0,s*(.12*arm+.21*q));co.rotation.x=-.30-.38*flex-.82*arm+.19*bat-.44*k;cx.rotation.x=-.47*passo-.45*k-.08*bat;j.rotation.x=.83*flex+.79*k+.17*bat;pe.rotation.x=-cx.rotation.x-j.rotation.x+.20*flex;});luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+1.3*arm)*(1-q));c.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
