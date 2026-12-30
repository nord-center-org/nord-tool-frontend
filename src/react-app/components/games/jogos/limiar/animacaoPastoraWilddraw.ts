import {Box3,MathUtils,type Group,type Mesh,type BufferAttribute,type MeshStandardMaterial} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_PASTORA={Caminhada:1.72,Ataque:2.56,Morte:2.55} as const;
export function controlarPastora(g:Group){
 const p=(n:string)=>g.getObjectByName("cobre:pastora:"+n)!,c=p("corpo"),h=p("cabeca"),staff=p("cajado"),esq=p("braco:-1"),dir=p("braco:1"),prumos=[0,1,2].map(i=>p("prumo:"+i)),manto=p("manto") as Mesh,am=p("amuleto") as Mesh;
 const ls=[-1,1].map(s=>({s,coxa:p("coxa:"+s),joelho:p("joelho:"+s),pe:p("pe:"+s)}));if(!c||!h||!staff||!esq||!dir||!manto||!am||!prumos.every(Boolean)||!ls.every(l=>l.coxa&&l.joelho&&l.pe))return;
 const mat=am.material as MeshStandardMaterial,brilho=mat.emissiveIntensity,pos=manto.geometry.getAttribute("position") as BufferAttribute,orig=Float32Array.from(pos.array),box=new Box3(),base=c.position.clone(),piso=box.setFromObject(g,true).min.y;
 return(mov:MovimentoMob|undefined,t=0)=>{const f=t*2*Math.PI/TEMPOS_PASTORA.Caminhada,m=mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.45,2.24):0,erg=a?MathUtils.smoothstep(t,.1,.94)*(1-MathUtils.smoothstep(t,1.35,2.56)):0,pulso=a?MathUtils.smoothstep(t,.9,1.2)*(1-MathUtils.smoothstep(t,1.4,2.2)):0;
 c.position.copy(base);c.rotation.set(.04*(m?Math.sin(f):0)-.11*erg+.12*q,0,.075*(m?Math.sin(f):0)+1.47*q);h.rotation.set(.06*(m?Math.sin(f):0)-.15*erg+.18*q,.11*erg,0);
 dir.rotation.set((m?.08*Math.sin(f):0)-.40*erg+.12*q,0,.28*erg-.24*q);esq.rotation.set((m?-.19*Math.sin(f):0)-.63*erg+.2*q,0,.38*erg-.15*q);
 staff.rotation.x=-dir.rotation.x-.05*(m?Math.sin(f):0)+.18*pulso;staff.rotation.z=-dir.rotation.z+.11*erg+.12*q;
 for(const [i,o] of prumos.entries()){o.rotation.x=(m?.16*Math.sin(f-i*.48):0)+.33*erg*Math.sin(t*8-i*.63)+.33*q;o.rotation.z=(m?.08*Math.cos(f-i*.4):0)+.12*erg*Math.cos(t*6-i*.5)-1.42*q;}
 for(const {s,coxa,joelho,pe} of ls){const f2=f+(s>0?Math.PI:0),passo=m?Math.sin(f2):0,flex=m?Math.max(0,Math.sin(f2-.45)):0;coxa.rotation.x=.28*passo-.10*erg+.44*q;joelho.rotation.x=-.48*flex-.18*erg-.63*q;pe.rotation.x=-coxa.rotation.x-joelho.rotation.x;}
 for(let i=0;i<pos.count;i++){const x=orig[3*i],y=orig[3*i+1],z=orig[3*i+2],w=MathUtils.clamp((1.45-y)/1.1,0,1)**2;pos.setXYZ(i,x+w*(m?.045*Math.sin(f+z*8):0)+w*.08*erg,y+w*.033*(m?Math.cos(f+x*7):0),z+w*((m?.06*Math.cos(f+x*9):0)+.13*erg+.15*q));}pos.needsUpdate=true;manto.geometry.computeVertexNormals();mat.emissiveIntensity=brilho+2.8*pulso;
 c.position.y+=piso-box.setFromObject(g,true).min.y;
 };
}
