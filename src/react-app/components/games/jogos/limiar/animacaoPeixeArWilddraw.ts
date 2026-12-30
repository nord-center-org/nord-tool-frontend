import {Box3,MathUtils,Mesh,MeshStandardMaterial,type Group} from "three";import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_PEIXE_AR={Caminhada:1.14,Ataque:1.55,Morte:1.95} as const;
export function controlarPeixeAr(g:Group){const p=(n:string)=>g.getObjectByName("picos:peixe:"+n)!,c=p("corpo"),cauda=p("cauda"),dorso=p("dorso"),ls=[-1,1].map(s=>({s,n:p("nadadeira:"+s),b:p("bifurcacao:"+s)}));if(!c||!cauda||!dorso||!ls.every(o=>o.n&&o.b))return;
 const b=new Box3(),base=c.position.clone(),luzes:MeshStandardMaterial[]=[];c.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0){o.material=o.material.clone();luzes.push(o.material);}});const ints=luzes.map(o=>o.emissiveIntensity);
 return(mov:MovimentoMob|undefined,t=0)=>{const f=t*2*Math.PI/TEMPOS_PEIXE_AR.Caminhada,m=mov==="Voo"||mov==="Caminhada",a=mov==="Ataque",d=mov==="Morte",q=d?MathUtils.smoothstep(t,.13,1.64):0,rec=a?MathUtils.smoothstep(t,0,.43)*(1-MathUtils.smoothstep(t,.43,.63)):0,bote=a?MathUtils.smoothstep(t,.43,.63)*(1-MathUtils.smoothstep(t,.78,1.55)):0;
 c.position.copy(base);c.position.y+=m?.06*Math.sin(f):.11*rec;c.position.z+=-.16*rec+.34*bote;c.rotation.set(.11*rec-.18*bote,0,1.52*q+(m?.10*Math.sin(f-.4):0));
 cauda.rotation.y=(m?.53*Math.sin(f):0)+.62*rec-.38*bote+.24*q;dorso.rotation.z=.15*q+(m?.09*Math.sin(f-.5):0);
 ls.forEach(({s,n,b})=>{n.rotation.y=s*((m?.37*Math.sin(f+.6):0)+.43*rec-.46*bote+.88*q);b.rotation.x=s*((m?.18*Math.sin(f-.7):0)-.21*rec+.17*bote+.28*q);b.rotation.y=(m?.26*Math.sin(f-1.1):0)+.19*q;});luzes.forEach((o,i)=>o.emissiveIntensity=ints[i]*(1-q));if(d)c.position.y+=MathUtils.smoothstep(t,.12,1.67)*(.025-b.setFromObject(g,true).min.y);
 };
}
