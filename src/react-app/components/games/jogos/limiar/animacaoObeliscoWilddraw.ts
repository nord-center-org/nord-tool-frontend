import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_OBELISCO={Caminhada:1.62,Ataque:2.12,Morte:2.4} as const;
export function controlarObelisco(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:obelisco:"+n)!,corpo=p("corpo"),arco=p("arco"),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("perna:"+s+":"+i),c:p("inferior:"+s+":"+i)})));
 if(!corpo||!arco||patas.some(l=>!l.o||!l.c))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=patas.map(l=>[l.o.position.y,b.setFromObject(l.o,true).min.y]);const luzes:MeshStandardMaterial[]=[];arco.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});const ints=luzes.map(o=>o.emissiveIntensity);
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_OBELISCO.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
 const subir=at?MathUtils.smoothstep(t,0,.79)*(1-MathUtils.smoothstep(t,.82,1.08)):0,golpe=at?MathUtils.smoothstep(t,.82,1.08)*(1-MathUtils.smoothstep(t,1.22,2.12)):0,cair=d?MathUtils.smoothstep(t,.45,2.0):0,ceder=d?MathUtils.smoothstep(t,.05,.82):0;
 corpo.position.copy(orig);corpo.rotation.set(-.13*subir+.22*golpe+1.43*cair,0,m?.035*Math.sin(f):.18*cair);arco.rotation.x=-.11*subir+.12*golpe;
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+2.5*subir+1.5*golpe)*(1-cair));
 patas.forEach(({s,i,o,c},j)=>{const fase=f+(i+(s===1?1:0))*Math.PI,lift=m?Math.max(0,Math.sin(fase)):0;o.position.y=alt[j][0];o.rotation.set(m?.18*Math.cos(fase):i===1?-.31*subir+.35*golpe+.16*ceder:.10*subir-.13*golpe-.2*ceder,0,s*.13*cair);c.rotation.x=m?-.22*lift:.35*ceder;if(m||at)o.position.y+=alt[j][1]+.12*lift**2-b.setFromObject(o,true).min.y;});
 if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
