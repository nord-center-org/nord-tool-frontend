import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_JAVALI_POMAR={Caminhada:1.36,Ataque:2.30,Morte:2.98} as const;

export function controlarJavaliPomar(g:Group){const p=(n:string)=>g.getObjectByName("pomar:javali:"+n)!,c=p("corpo"),h=p("cabeca"),ca=p("cauda"),ls=[-1,1].flatMap(s=>[0,1].map(i=>({s,i,u:p("coxa:"+s+":"+i),l:p("joelho:"+s+":"+i)})));
if(!c||!h||!ca||!ls.every(l=>l.u&&l.l))return;
const base=c.position.clone(),box=new Box3(),piso=box.setFromObject(g,true).min.y;

return(mov:MovimentoMob|undefined,t=0)=>{const m=mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",f=t*2*Math.PI/TEMPOS_JAVALI_POMAR.Caminhada,raspa=a?MathUtils.smoothstep(t,.02,.38)*(1-MathUtils.smoothstep(t,.44,.74)):0,prep=a?MathUtils.smoothstep(t,.09,.83)*(1-MathUtils.smoothstep(t,.83,1.12)):0,hit=a?MathUtils.smoothstep(t,.83,1.12)*(1-MathUtils.smoothstep(t,1.36,2.30)):0,k=d?MathUtils.smoothstep(t,.03,.76):0,q=d?MathUtils.smoothstep(t,.68,2.72):0;
c.position.copy(base);
c.rotation.set((m ? .025*Math.sin(2*f):0)+.11*prep+.16*hit+.12*k-.02*q,0,(m ? .033*Math.sin(f):0)+1.52*q);
c.position.z+=.28*hit;
h.rotation.x=(m ? .06*Math.sin(f-.25):0)+.32*prep+.22*hit+.18*q;
h.rotation.z=-.23*q;
ca.rotation.y=(m ? .16*Math.sin(f-.6):0)+.36*q;
ca.rotation.x=.23*q;
for(const {s,i,u,l} of ls){const f2=f+(s>0?0:Math.PI)+(i===0?0:Math.PI*.74),x=m?Math.sin(f2):0,flex=m?Math.max(0,Math.cos(f2)):0,r=s>0&&i===0?raspa:0;
u.rotation.x=.29*x-.48*r+(i===0 ? .16:-.29)*prep+(i===0?-.53:.47)*hit+(i===0?-.32:.31)*k+.21*q;
l.rotation.x=(i===0 ? .46:-.36)*flex+.65*r+(i===0 ? .28:-.31)*prep+(i===0 ? .13:-.20)*hit+(i===0 ? .53:-.47)*k+.13*q;
u.rotation.z=s*(-.28*q);
}for(let i=0;
i<12;
i++)p("crina:"+i).rotation.x=(m ? .057*Math.sin(f-i*.31):0)+.21*prep-.34*hit+.24*q;
for(const s of [-1,1]){p("orelha:"+s).rotation.z=s*((m ? .11*Math.sin(f+s):0)+.22*prep-.31*hit+.40*q);
p("ramo:"+s).rotation.x=(m ? .09*Math.sin(f-.5+s*.2):0)+.17*prep-.34*hit+.36*q;
}if(m||a||d)c.position.y+=piso-box.setFromObject(g,true).min.y;
};
}
