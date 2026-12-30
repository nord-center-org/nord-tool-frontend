import {Box3,MathUtils,Mesh,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_TATU_COSTA={Caminhada:1.14,Ataque:1.43,Morte:1.77} as const;
export function controlarTatuCosta(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:tatu:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),cauda=p("cauda"),placas=Array.from({length:8},(_,i)=>p("placa:"+i)),patas=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,o:p("pata:"+s+":"+i)})));
 if(!corpo||!cab||!(cauda instanceof Mesh)||!placas.every(Boolean)||patas.some(x=>!x.o))return;
 const b=new Box3(),piso=b.setFromObject(g,true).min.y,base=corpo.position.clone(),h0=cab.position.clone(),pos=cauda.geometry.getAttribute("position"),orig=Float32Array.from(pos.array);
 return(mov:MovimentoMob|undefined,t=0)=>{
  const w=mov==="Caminhada",a=mov==="Ataque",m=mov==="Morte",f=t*2*Math.PI/TEMPOS_TATU_COSTA.Caminhada;
  const retrair=a?MathUtils.smoothstep(t,0,.48)*(1-MathUtils.smoothstep(t,.88,1.43)):0;
  const investida=a?MathUtils.smoothstep(t,.46,.68)*(1-MathUtils.smoothstep(t,.82,1.43)):0;
  const d=m?MathUtils.smoothstep(t,.12,1.46):0;
  corpo.position.copy(base);corpo.position.z+=.28*investida;
  corpo.rotation.set(.27*retrair-.18*investida,0,m?1.53*d:w?.045*Math.sin(f):0);
  cab.position.copy(h0);cab.position.z-=.19*retrair+.13*d;cab.rotation.x=.40*retrair+.31*d;
  placas.forEach((o,i)=>{o.rotation.x=.055*retrair*Math.sin(i*.45)+(w?.045*Math.sin(f-i*.44):0);o.rotation.z=w?.035*Math.cos(f-i*.6):0;});
  for(const {s,i,o} of patas){
    const fase=f+(i+(s===1?1:0))*Math.PI,lift=w?Math.max(0,Math.sin(fase))**2:0;
    o.rotation.set((w?.27*Math.cos(fase)-.21*lift:0)-.25*retrair+.34*d,0,s*(.13*lift-.57*d-.21*retrair));
  }
  for(let i=0;i<pos.count;i++){
   const j=i*3,k=MathUtils.smoothstep(-orig[j+2],.78,1.52),x=orig[j]+k*(w?.17*Math.sin(f-k*1.6):.17*retrair-.22*d);
   pos.setXYZ(i,x,orig[j+1]+k*(.10*retrair+.18*d),orig[j+2]-.05*k*investida);
  }
  pos.needsUpdate=true;cauda.geometry.computeVertexNormals();cauda.geometry.computeBoundingBox();cauda.geometry.computeBoundingSphere();
  if(mov)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
