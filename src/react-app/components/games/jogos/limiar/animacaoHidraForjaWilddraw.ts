import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_HIDRA_FORJA={Caminhada:1.65,Ataque:2.65,Morte:2.9} as const;
export function controlarHidraForja(g:Group){const p=(n:string)=>g.getObjectByName("forja:hidra:"+n)!,c=p("corpo"),hs=[-1,0,1].map(i=>({i,pesc:p("pescoco:"+i),h:p("cabeca:"+i),mand:p("mandibula:"+i)})),ls=[-1,1].flatMap(s=>[-.51,.39].map(z=>({s,z,perna:p("perna:"+s+":"+z),j:p("joelho:"+s+":"+z),pe:p("pe:"+s+":"+z)})));if(!c||!hs.every(l=>l.pesc&&l.h&&l.mand)||!ls.every(l=>l.perna&&l.j&&l.pe))return;
 const b=new Box3(),base=c.position.clone(),piso=b.setFromObject(g,true).min.y,luzes:MeshStandardMaterial[]=[];c.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});const ints=luzes.map(o=>o.emissiveIntensity);
 return(mov:MovimentoMob|undefined,t=0)=>{const f=t*2*Math.PI/TEMPOS_HIDRA_FORJA.Caminhada,m=mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.27,2.25):0,arm=a?MathUtils.smoothstep(t,0,.48)*(1-MathUtils.smoothstep(t,1.77,2.6)):0;
 c.position.copy(base);c.rotation.set(.11*q,0,.23*q+(m?.035*Math.sin(f):0));
 ls.forEach(({s,z,perna,j,pe})=>{const fase=f+(s*z>0?Math.PI:0),passo=m?Math.sin(fase):0,flex=m?Math.max(0,Math.sin(fase-.3)):0;perna.rotation.y=s*.26*passo;perna.rotation.z=s*(-.21*flex+.16*arm+.18*q);j.rotation.x=.39*flex+.18*q;j.rotation.z=s*(-.12*arm+1.42*q);pe.rotation.z=-perna.rotation.z-j.rotation.z;pe.rotation.x=-j.rotation.x;});
 hs.forEach(({i,pesc,h,mand},j)=>{const inicio=.42+j*.48,car=a?MathUtils.smoothstep(t,inicio-.36,inicio)*(1-MathUtils.smoothstep(t,inicio+.18,inicio+.38)):0,bat=a?MathUtils.smoothstep(t,inicio+.08,inicio+.30)*(1-MathUtils.smoothstep(t,inicio+.40,inicio+.85)):0;pesc.rotation.set((m?.075*Math.sin(f+j*.8):0)-.19*car+.49*bat+(i===0?1.23:.86)*q,i*.09*bat,i*(-.12*arm+.78*q));h.rotation.x=-.16*bat+.32*q;mand.rotation.x=.57*car+.14*bat+.23*q;});
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+1.5*arm)*(1-q));c.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
