import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_TECELA_SAL={Voo:1.30,Ataque:1.92,Morte:2.18} as const;
export function controlarTecelaSal(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:tecela:"+n)!,corpo=p("corpo"),lados=[-1,1].map(s=>({s,asa:p("asa:"+s),veus:Array.from({length:6},(_,i)=>p("veu:"+s+":"+i))}));
 if(!corpo||lados.some(l=>!l.asa||!l.veus.every(Boolean)))return;
 const luzes:MeshStandardMaterial[]=[];corpo.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});
 const ints=luzes.map(o=>o.emissiveIntensity),b=new Box3(),orig=corpo.position.clone(),tecidos=lados.map(l=>l.veus.map(o=>{const meshes:{m:Mesh;v:Float32Array}[]=[];o.traverse(m=>{if(m instanceof Mesh)meshes.push({m,v:Float32Array.from(m.geometry.attributes.position.array)});});return meshes;}));
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_TECELA_SAL.Voo,m=(mov==="Voo"||mov==="Caminhada"),at=mov==="Ataque",d=mov==="Morte";
 const abrir=at?MathUtils.smoothstep(t,0,.52)*(1-MathUtils.smoothstep(t,.98,1.92)):0,pulso=at?MathUtils.smoothstep(t,.52,.75)*(1-MathUtils.smoothstep(t,.86,1.45)):0,cair=d?MathUtils.smoothstep(t,.17,1.82):0;
 corpo.position.copy(orig);corpo.position.y+=(m?.09*Math.sin(f):0)+.18*abrir;corpo.rotation.set(.08*pulso+1.48*cair,0,.14*cair+(m?.04*Math.sin(f):0));
 luzes.forEach((o,i)=>o.emissiveIntensity=(ints[i]+3*pulso)*(1-cair));
 lados.forEach((l,j)=>{l.asa.rotation.set(.22*abrir,l.s*(.36*abrir+.28*cair),l.s*((m?.22*Math.sin(f):0)+.43*abrir-.13*cair));l.veus.forEach((o,i)=>{
   const onda=m?.24*Math.sin(f-i*.37):pulso*.27*Math.sin(t*12-i*.48);
   o.rotation.set(onda+.15*cair,0,l.s*(.14*abrir+.10*cair));
   for(const {m:mesh,v} of tecidos[j][i]){const pos=mesh.geometry.attributes.position;for(let k=0;k<pos.count;k++){const y=v[3*k+1],w=Math.max(0,1.39-y)**2;pos.setXYZ(k,v[3*k]+l.s*.07*onda*w,y,v[3*k+2]+.24*onda*w);}pos.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();}
 });});
 if(d)corpo.position.y+=(.02-b.setFromObject(g,true).min.y)*cair;
 };
}
