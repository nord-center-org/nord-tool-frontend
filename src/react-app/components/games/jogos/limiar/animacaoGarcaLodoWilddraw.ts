import {Box3,MathUtils,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_GARCA_LODO={Caminhada:1.35,Ataque:1.72,Morte:2.15} as const;
export function controlarGarcaLodo(g:Group){
  const p=(n:string)=>g.getObjectByName("garca-lodo:"+n);
  const corpo=p("corpo"),pescoco=p("pescoco"),nuca=p("nuca"),cabeca=p("cabeca"),mandibula=p("mandibula");
  const pernas=[-1,1].map(l=>({l,perna:p("perna:"+l)!,canela:p("canela:"+l)!,pe:p("pe:"+l)!,asa:p("asa:"+l)!}));
  if(!corpo||!pescoco||!nuca||!cabeca||!mandibula||pernas.some(o=>!o.perna||!o.canela||!o.pe||!o.asa))return undefined;
  const base=corpo.position.clone(),b=new Box3(),v=new Vector3(),min=()=>{g.updateWorldMatrix(true,true);return b.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;};
  const piso=min();
  return(mov:MovimentoMob|undefined,t=0)=>{
    t=Math.max(0,t);
    const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
    const a=anda?TAU*t/TEMPOS_GARCA_LODO.Caminhada:0,q=Math.sin(a);
    const mirar=ataca?s(t,.04,.55)*(1-s(t,.61,.79)):0;
    const bicada=ataca?s(t,.54,.77)*(1-s(t,.82,1.25)):0;
    const fechar=ataca?s(t,.67,.77)*(1-s(t,.79,.90)):0;
    const ajoelhar=morre?s(t,.05,.78):0,queda=morre?s(t,.57,1.91):0;
    corpo.position.set(base.x+.016*q+.21*queda,base.y+(anda?.018*Math.sin(a*2):0)-.035*mirar-.06*bicada-.55*ajoelhar,base.z-.052*mirar+.13*bicada);
    corpo.rotation.set(.042*q-.10*mirar+.19*bicada+.17*ajoelhar,.035*q, .035*q-1.41*queda);
    pescoco.rotation.set(.14*q-.31*mirar+.79*bicada+.43*ajoelhar,0,-.32*queda);
    nuca.rotation.set(-.20*q-.36*mirar+.66*bicada+.33*ajoelhar,0,.25*queda);
    cabeca.rotation.set(.07*q+.61*mirar-.62*bicada-.70*queda,0,-.11*queda);
    mandibula.rotation.x=.29*mirar+.39*bicada-.52*fechar;
    for(const {l,perna,canela,pe,asa} of pernas){
      const f=a+(l<0?Math.PI:0),passo=anda?Math.sin(f):0,lev=anda?Math.max(0,Math.cos(f)):0;
      perna.rotation.set(.39*passo+.33*mirar-.13*bicada+1.24*ajoelhar+1.02*queda,0,l*(.057*lev-.47*queda));
      canela.rotation.x=-.87*lev-.34*mirar+.16*bicada-1.75*ajoelhar+.63*queda;
      pe.rotation.set(-.31*passo+.53*lev-.16*mirar+.40*queda,0,l*.24*queda);
      asa.rotation.set(.07*passo+.10*mirar+.16*bicada+.31*queda,l*(.10*lev+.23*bicada+.26*queda),l*(.09*lev+.22*bicada+(l>0?.39:-.12)*queda));
    }
    corpo.position.y+=piso-min();
  };
}
