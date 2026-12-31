import {Box3,MathUtils,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_LEBRE_SAL={Caminhada:.94,Ataque:1.44,Morte:1.62} as const;
export function controlarLebreSal(g:Group){
 const p=(n:string)=>g.getObjectByName("sal:lebre:"+n)!,corpo=p("corpo"),cab=p("cabeca"),lados=[-1,1].map(s=>({s,o:p("orelha:"+s),t:p("tras:"+s),pe:p("pe:"+s),f:p("frente:"+s)}));
 if(!corpo||!cab||lados.some(l=>!l.o||!l.t||!l.pe||!l.f))return;
 const b=new Box3(),orig=corpo.position.clone(),piso=b.setFromObject(g,true).min.y;
 return (mov:MovimentoMob|undefined,t=0)=>{
 const f=t*2*Math.PI/TEMPOS_LEBRE_SAL.Caminhada,m=mov==="Caminhada",at=mov==="Ataque",d=mov==="Morte";
 const salto=m?Math.max(0,Math.sin(f))**2:0,agacha=m?Math.max(0,-Math.sin(f)):0;
 const rec=at?MathUtils.smoothstep(t,0,.34)*(1-MathUtils.smoothstep(t,.34,.52)):0,bote=at?MathUtils.smoothstep(t,.34,.61)*(1-MathUtils.smoothstep(t,.77,1.44)):0,cair=d?MathUtils.smoothstep(t,.13,1.20):0;
 corpo.position.copy(orig);corpo.position.z+=-.12*rec+.23*bote;corpo.rotation.set(-.12*salto+.13*agacha+.2*rec-.23*bote,0,1.72*cair);cab.rotation.x=.13*rec-.16*bote;
 lados.forEach(l=>{l.o.rotation.set(m?.28*Math.sin(f-.65):-.35*rec+.49*bote+.65*cair,0,l.s*.16*cair);l.t.rotation.x=m?.43*agacha-.56*salto:.46*rec-.72*bote+.37*cair;l.pe.rotation.x=m?-.36*agacha+.50*salto:-.35*rec+.45*bote;l.f.rotation.x=m?.42*Math.sin(f-.5):-.85*bote+.30*rec+.28*cair;});
 if(m||at||d)corpo.position.y+=piso-b.setFromObject(g,true).min.y+.22*salto+.22*bote;
 };
}
