import { Box3,MathUtils,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_ESCORPIAO={Caminhada:1.42,Ataque:1.79,Morte:1.96} as const;

export function controlarEscorpiao(g:Group){
  const achar=(n:string)=>g.getObjectByName("escorpiao:"+n);
  const corpo=achar("corpo"),cauda=achar("cauda"),arco=achar("arco"),ponteiro=achar("ponteiro");
  const pinças=[-1,1].map(l=>({l,braco:achar("braco:"+l)!,mao:achar("mao:"+l)!,garra:achar("garra:"+l)!,dente:achar("dente:"+l)!}));
  const patas=[-1,1].flatMap(l=>[0,1,2,3].map(i=>({l,i,perna:achar("perna:"+l+":"+i)!,joelho:achar("joelho:"+l+":"+i)!,pe:achar("pe:"+l+":"+i)!})));
  if(!corpo||!cauda||!arco||!ponteiro||pinças.some(a=>!a.braco||!a.mao||!a.garra||!a.dente)||
    patas.some(a=>!a.perna||!a.joelho||!a.pe))return undefined;
  const pos=corpo.position.clone(),v=new Vector3(),caixa=new Box3();
  g.updateWorldMatrix(true,true);
  const chao=caixa.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;
  const apoios=patas.map(({perna,pe})=>[perna.position.y,caixa.setFromObject(pe,true).min.y-g.getWorldPosition(v).y]);
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=t*TAU/TEMPOS_ESCORPIAO.Caminhada;
    const andar=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const armar=ataque?s(t,.06,.46)*(1-s(t,.52,.74)):0;
    const beliscar=ataque?s(t,.30,.42)*(1-s(t,.54,.85)):0;
    const picada=ataque?s(t,.51,.73)*(1-s(t,.78,1.16)):0;
    const contragolpe=ataque?s(t,.76,.94)*(1-s(t,1.03,1.46)):0;
    const queda=morte?s(t,.21,1.20):0,repouso=morte?s(t,.83,1.75):0;
    const tremor=morte?Math.sin(t*32)*s(t,.03,.22)*(1-s(t,.29,.86)):0;
    const onda=andar?Math.sin(a):0;
    corpo.position.set(pos.x+.037*onda+.081*queda,pos.y+(andar?.014*Math.cos(2*a):0)-.052*picada-.165*queda,
      pos.z-.055*armar+.247*picada-.054*contragolpe+.04*queda);
    corpo.rotation.set(.03*onda-.11*armar+.23*picada+.15*queda,.075*onda-.084*picada+.13*queda,.053*onda+.35*queda+.044*tremor);
    cauda.rotation.set(.085*onda-.53*armar+.89*picada-.42*contragolpe-.15*queda,
      andar?.21*Math.sin(a-.53):.095*armar+.28*repouso,.12*picada-1.81*queda+.10*tremor);
    arco.rotation.set(.09*onda-.31*armar-.61*picada+.14*contragolpe-.12*repouso,.089*onda-.33*queda,.11*tremor);
    ponteiro.rotation.set(.13*armar+.38*picada+.21*contragolpe+.28*repouso,0,.09*picada+.16*repouso);
    pinças.forEach(({l,braco,mao,garra,dente})=>{
      const medir=andar?Math.sin(a-l*.38):0;
      braco.rotation.set(.11*medir-.22*armar+.18*picada-.25*queda,l*(.095*medir-.25*armar-.32*beliscar),l*(.095*armar+.30*repouso));
      mao.rotation.y=l*(-.12*armar-.15*picada+.29*repouso);
      garra.rotation.y=l*(.39*armar-.59*beliscar+.18*repouso);
      dente.rotation.y=l*(-.18*armar+.26*beliscar-.14*repouso);
    });
    patas.forEach(({l,i,perna,joelho,pe},k)=>{
      const fase=a+i*.78+(l>0?Math.PI:0);
      const levantar=andar?Math.max(0,Math.sin(fase)):0;
      const trilho=andar?Math.cos(fase):0;
      const soltar=morte?s(t,.18+i*.07+(l>0?.17:0),1.16+i*.08):0;
      perna.position.y=apoios[k][0];
      perna.rotation.set(.13*trilho+.12*armar+.18*soltar,l*(-.25*trilho-.14*picada+.26*soltar),
        l*(.23*levantar+.14*picada+(l<0?1.70:1.43)*soltar));
      joelho.rotation.z=l*(.42*levantar-.19*armar-.58*soltar);
      joelho.rotation.x=.11*trilho-.21*picada+.40*soltar;
      pe.rotation.z=-.32*perna.rotation.z-.60*joelho.rotation.z;
      if(mov&&!morte){
        pe.updateWorldMatrix(true,true);
        const delta=g.getWorldPosition(v).y+apoios[k][1]+.083*levantar**1.55-caixa.setFromObject(pe,true).min.y;
        perna.position.y+=delta/(Math.cos(corpo.rotation.x)*Math.cos(corpo.rotation.z));
      }
    });
    if(morte||ataque){
      corpo.updateWorldMatrix(true,true);
      const delta=g.getWorldPosition(v).y+chao-caixa.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,delta)+Math.min(0,delta)*s(t,1.22,1.87);
    }
  };
}
