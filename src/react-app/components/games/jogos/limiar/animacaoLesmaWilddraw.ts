import {Box3,MathUtils,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_LESMA={Caminhada:1.32,Ataque:1.45,Morte:1.83} as const;
export function controlarLesma(g:Group){
 const p=(n:string)=>g.getObjectByName("costa:lesma:"+n)!;
 const corpo=p("corpo"),cabeca=p("cabeca"),antenas=[-1,1].map(s=>p("antena:"+s)),guelras=[-1,1].flatMap(s=>Array.from({length:6},(_,i)=>({s,i,o:p("guelra:"+s+":"+i)})));
 if(!corpo||!cabeca||!antenas.every(Boolean)||guelras.some(a=>!a.o))return;
 const box=new Box3(),piso=box.setFromObject(g,true).min.y,origem=corpo.position.clone(),c0=cabeca.position.clone();
 return (mov:MovimentoMob|undefined,t=0)=>{
   const f=t*2*Math.PI/TEMPOS_LESMA.Caminhada,marcha=mov==="Caminhada",morte=mov==="Morte",ataque=mov==="Ataque";
   const preparar=ataque?MathUtils.smoothstep(t,0,.47)*(1-MathUtils.smoothstep(t,.47,.71)):0;
   const b=ataque?MathUtils.smoothstep(t,.47,.76)*(1-MathUtils.smoothstep(t,.85,1.45)):0;
   const d=morte?MathUtils.smoothstep(t,.06,1.65):0;
   const onda=marcha?Math.sin(f):0;
   corpo.position.copy(origem);corpo.scale.set(1-.04*onda+.16*preparar+.23*d,1-.12*onda+.17*preparar-.18*b-.49*d,1+.08*onda-.10*preparar+.16*b-.08*d);
   cabeca.position.copy(c0);cabeca.position.z+=.07*onda-.08*preparar+.13*b-.08*d;
   cabeca.rotation.set(-.08*onda-.28*preparar+.30*b+.35*d,0,.12*d);
   antenas.forEach((o,i)=>{o.rotation.set((marcha?.12*Math.sin(f+i*.7):0)-.20*preparar+.38*b+.84*d,0,(i===0?-1:1)*(.23*b+.25*d));});
   for(const {s,i,o} of guelras)o.rotation.z=s*((marcha?.15*Math.sin(f-i*.5):0)-.38*preparar+.22*b+.63*d);
   if(mov)corpo.position.y+=piso-box.setFromObject(g,true).min.y;
 };
}
