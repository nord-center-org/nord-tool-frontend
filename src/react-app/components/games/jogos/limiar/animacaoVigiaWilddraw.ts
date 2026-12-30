import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_VIGIA={Caminhada:1.4,Ataque:1.85,Morte:2.2} as const;
export function controlarVigia(g:Group){const p=(n:string)=>g.getObjectByName("forja:vigia:"+n)!,c=p("corpo"),v=p("visor"),ls=[-1,1].flatMap(s=>[-.39,.34].map(z=>({s,z,perna:p("perna:"+s+":"+z),j:p("joelho:"+s+":"+z),pe:p("pe:"+s+":"+z),pist:p("pistao:"+s+":"+z)})));if(!c||!v||!ls.every(l=>l.perna&&l.j&&l.pe&&l.pist))return;
 const b=new Box3(),piso=b.setFromObject(g,true).min.y,base=c.position.clone(),luzes:MeshStandardMaterial[]=[];v.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});const ints=luzes.map(o=>o.emissiveIntensity);
 return(mov:MovimentoMob|undefined,t=0)=>{const f=t*2*Math.PI/TEMPOS_VIGIA.Caminhada,m=mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.2,1.8):0,arm=a?MathUtils.smoothstep(t,0,.62)*(1-MathUtils.smoothstep(t,.62,.86)):0,bat=a?MathUtils.smoothstep(t,.62,.84)*(1-MathUtils.smoothstep(t,.94,1.85)):0;
 c.position.copy(base);c.rotation.set(.12*bat-.08*arm,0, .20*q+(m?.035*Math.sin(f):0));v.scale.set(1+.10*arm-.14*bat,1+.10*arm-.14*bat,1+.16*arm);
 ls.forEach(({s,z,perna,j,pe,pist})=>{const fase=f+(s*z>0?Math.PI:0),passo=m?Math.sin(fase):0,flex=m?Math.max(0,Math.sin(fase-.3)):0;perna.rotation.y=s*(.27*passo+.32*q);perna.rotation.z=s*(-.23*flex+.31*arm+.15*q);j.rotation.x=.34*flex-.21*arm+.18*bat+.18*q;j.rotation.z=s*(-.26*arm+1.46*q);pe.rotation.z=-perna.rotation.z-j.rotation.z;pe.rotation.x=-j.rotation.x;pist.scale.y=1-.13*flex-.13*arm-.11*q;});
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+2.8*arm+1.5*bat)*(1-q));c.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
