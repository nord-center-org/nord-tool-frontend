import {Box3,MathUtils,Mesh,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_ESCORIA={Caminhada:.94,Ataque:1.62,Morte:1.92} as const;
export function controlarEscoria(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:escoria:"+n)!;
 const corpo=p("corpo"),cauda=p("cauda"),pele=p("pele") as Mesh,placas=Array.from({length:5},(_,i)=>p("placa:"+(i+1))),lados=[-1,1].map(s=>({s,braco:p("braco:"+s),pincas:[-1,1].map(j=>p("pinca:"+s+":"+j)),patas:[0,1,2,3].map(i=>p("pata:"+s+":"+i))}));
 if(!corpo||!cauda||!pele||!placas.every(Boolean)||lados.some(l=>!l.braco||!l.pincas.every(Boolean)||!l.patas.every(Boolean)))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y,alt=lados.map(l=>l.patas.map(o=>[o.position.y,b.setFromObject(o,true).min.y])),bases=placas.map(o=>o.position.clone()),pos=pele.geometry.attributes.position,v=Float32Array.from(pos.array);
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_ESCORIA.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const abrir=at?MathUtils.smoothstep(t,0,.29)*(1-MathUtils.smoothstep(t,.32,.48)):0,prender=at?MathUtils.smoothstep(t,.29,.48)*(1-MathUtils.smoothstep(t,.9,1.62)):0,picar=at?MathUtils.smoothstep(t,.48,.83)*(1-MathUtils.smoothstep(t,1.02,1.62)):0,cair=d?MathUtils.smoothstep(t,.15,1.50):0;
   corpo.position.copy(orig);corpo.rotation.set(-.06*picar,0,2.97*cair+(m?.032*Math.sin(f):0));cauda.rotation.set(-.22*abrir+.40*picar-2.12*cair,m?.06*Math.sin(f):0,0);
   const dz=(y:number)=>Math.max(0,y-.66)**2*(.34*picar-.16*abrir),dx=(y:number)=>m?.07*Math.max(0,y-.60)*Math.sin(f-y*3):0;
   for(let j=0;j<pos.count;j++){const y=v[3*j+1];pos.setXYZ(j,v[3*j]+dx(y),y,v[3*j+2]+dz(y));}
   pos.needsUpdate=true;pele.geometry.computeVertexNormals();pele.geometry.computeBoundingBox();pele.geometry.computeBoundingSphere();
   placas.forEach((o,i)=>{o.position.copy(bases[i]);o.position.z+=dz(bases[i].y);o.position.x+=dx(bases[i].y);});
   lados.forEach((l,i)=>{
     l.braco.rotation.set(-.30*abrir+.18*prender,l.s*(-.14*abrir+.18*prender),-l.s*.12*cair);
     l.pincas.forEach((o,j)=>o.rotation.y=(j===0?-1:1)*(.40*abrir-.41*prender));
     l.patas.forEach((o,j)=>{const fase=f+(i+j)*Math.PI+j*.28,lift=m?.09*Math.max(0,Math.sin(fase))**2:0;o.position.y=alt[i][j][0];o.rotation.set(0,m?l.s*.14*Math.cos(fase):0,l.s*(lift-.66*cair));if(m||at)o.position.y+=alt[i][j][1]+lift-b.setFromObject(o,true).min.y;});
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
