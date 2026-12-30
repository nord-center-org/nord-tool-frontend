import {Box3,MathUtils,Mesh,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_MORCEGO_AMBAR={Voo:.72,Ataque:1.34,Morte:1.82} as const;
export function controlarMorcegoAmbar(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:morcego:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,asa:p("asa:"+s),pata:p("pata:"+s)}));
 if(!corpo||!cab||lados.some(l=>!l.asa||!l.pata))return;
 const mesh=lados.map(l=>{const ar:{o:Mesh;v:Float32Array}[]=[];l.asa.traverse(o=>{if(o instanceof Mesh){ar.push({o,v:Float32Array.from(o.geometry.attributes.position.array)});}});return ar;});
 const b=new Box3(),orig=corpo.position.clone();
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_MORCEGO_AMBAR.Voo,m=(mov==="Voo"||mov==="Caminhada"),at=mov==="Ataque",d=mov==="Morte";
   const rec=at?MathUtils.smoothstep(t,0,.37)*(1-MathUtils.smoothstep(t,.38,.56)):0;
   const dive=at?MathUtils.smoothstep(t,.37,.58)*(1-MathUtils.smoothstep(t,.71,1.34)):0;
   const cair=d?MathUtils.smoothstep(t,.14,1.44):0;
   corpo.position.copy(orig);corpo.position.y+=(m?.075*Math.sin(f-.6):0)+.12*rec-.16*dive;corpo.position.z+=.24*dive-.10*rec;
   corpo.rotation.set(-.16*rec+.33*dive+.17*cair,0,1.56*cair+(m?.035*Math.sin(f*.5):0));cab.rotation.x=.22*dive-.15*rec;
   lados.forEach((l,i)=>{
     const flap=m?Math.sin(f):0,flex=m?.24*Math.sin(f-.8):.23*dive;
     l.asa.rotation.set(.16*dive,l.s*(.48*dive+1.28*cair),l.s*(.63*flap+.56*rec-.31*dive-.18*cair));
     l.pata.rotation.set(-.28*flap+.68*dive,.15*l.s*cair,0);
     for(const {o,v} of mesh[i]){
       const pos=o.geometry.attributes.position;
       for(let j=0;j<pos.count;j++){const x=v[j*3],y=v[j*3+1],z=v[j*3+2],k=Math.max(0,(Math.abs(x)-.15)/1.2);pos.setXYZ(j,x,y+flex*k*k,z-.18*flex*k*k);}
       pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
     }
   });
   if(d){const min=b.setFromObject(g,true).min.y;corpo.position.y+=(.02-min)*cair;}
 };
}
