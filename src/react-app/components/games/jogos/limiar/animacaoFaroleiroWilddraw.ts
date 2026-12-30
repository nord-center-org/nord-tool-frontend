import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_FAROLEIRO={Caminhada:1.18,Ataque:1.76,Morte:1.92} as const;
export function controlarFaroleiro(g:Group){
 const p=(n:string)=>g.getObjectByName("ambar:faroleiro:"+n)!;
 const corpo=p("corpo"),cab=p("cabeca"),bracos=p("bracos"),luz=p("luz") as Mesh,pernas=[-1,1].map(s=>({s,coxa:p("coxa:"+s),canela:p("canela:"+s)}));
 if(!corpo||!cab||!bracos||!luz||!(luz.material instanceof MeshStandardMaterial)||pernas.some(l=>!l.coxa||!l.canela))return;
 const mat=luz.material,orig=corpo.position.clone(),b=new Box3(),piso=b.setFromObject(g,true).min.y,alt=pernas.map(l=>[l.coxa.position.y,b.setFromObject(l.coxa,true).min.y]),escala=luz.scale.clone(),int=mat.emissiveIntensity;
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_FAROLEIRO.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
   const elevar=at?MathUtils.smoothstep(t,0,.49)*(1-MathUtils.smoothstep(t,1.02,1.76)):0,onda=at?MathUtils.smoothstep(t,.48,.67)*(1-MathUtils.smoothstep(t,.76,1.08)):0,cair=d?MathUtils.smoothstep(t,.22,1.52):0;
   corpo.position.copy(orig);corpo.rotation.set(-.12*elevar,0,.04*(m?Math.sin(f):0)-1.58*cair);
   cab.rotation.x=-.17*elevar+.24*cair;cab.rotation.y=m?.07*Math.sin(f):0;
   bracos.rotation.set(-.64*elevar+.25*cair+(m?.05*Math.sin(f-.6):0),0,m?.045*Math.sin(f):0);
   mat.emissiveIntensity=(int+4.0*onda)*(1-cair);luz.scale.copy(escala).multiplyScalar(1+.26*onda-.35*cair);
   pernas.forEach(({coxa,canela},i)=>{
     const fase=f+i*Math.PI,lift=m?Math.max(0,Math.sin(fase)):0;coxa.position.y=alt[i][0];
     coxa.rotation.set(m?.33*Math.cos(fase):.25*cair,0,0);canela.rotation.x=m?-.46*lift:-.40*cair;
     if(m||at)coxa.position.y+=alt[i][1]+.095*lift**2-b.setFromObject(coxa,true).min.y;
   });
   if(d)corpo.position.y+=piso-b.setFromObject(g,true).min.y;
 };
}
