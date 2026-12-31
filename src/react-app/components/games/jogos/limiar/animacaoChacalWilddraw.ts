import { Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_CHACAL={Caminhada:1.58,Ataque:1.71,Morte:2.14} as const;

export function controlarChacal(g:Group){
  const achar=(n:string)=>g.getObjectByName("chacal:"+n);
  const corpo=achar("corpo"),pescoco=achar("pescoco"),cabeca=achar("cabeca"),maxilar=achar("maxilar"),cauda=achar("cauda");
  const lados=[-1,1].map(l=>({l,orelha:achar("orelha:"+l)!,lua:achar("lua:"+l)!,olho:achar("olho:"+l)!,metal:achar("metal:"+l)}));
  const patas=[-1,1].flatMap(l=>[false,true].map(frente=>{
    const id=l+":"+(frente?"f":"t");return {l,frente,perna:achar("perna:"+id)!,joelho:achar("joelho:"+id)!,pe:achar("pe:"+id)!};
  }));
  if(!corpo||!pescoco||!cabeca||!maxilar||!cauda||
    lados.some(a=>!a.orelha||!a.lua||!a.olho)||patas.some(a=>!a.perna||!a.joelho||!a.pe))return undefined;
  const base=corpo.position.clone(),v=new Vector3(),caixa=new Box3();
  g.updateWorldMatrix(true,true);
  const y0=g.getWorldPosition(v).y,chao=caixa.setFromObject(corpo,true).min.y-y0;
  const apoios=patas.map(({perna,pe})=>[perna.position.y,caixa.setFromObject(pe,true).min.y-y0]);
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=t*TAU/TEMPOS_CHACAL.Caminhada;
    const andar=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const arm=ataque?s(t,.08,.46)*(1-s(t,.49,.70)):0;
    const lance=ataque?s(t,.48,.84)*(1-s(t,.90,1.58)):0;
    const ar=ataque?s(t,.51,.68)*(1-s(t,.70,.91)):0;
    const pouso=ataque?s(t,.79,.97)*(1-s(t,1.02,1.27)):0;
    const boteDoFocinho=ataque?s(t,.54,.75)*(1-s(t,.82,1.07)):0;
    const cair=morte?s(t,.19,1.29):0,apagar=morte?s(t,.70,1.64):0;
    const onda=andar?Math.sin(a):0;
    corpo.position.set(base.x+.028*onda+.095*cair,base.y-(andar?.022+.015*Math.cos(a*2):0)-.095*arm+.16*ar-.055*pouso-.31*cair,
      base.z-.097*arm+.31*lance-.095*cair);
    corpo.rotation.set(.042*onda-.20*arm-.19*ar+.17*pouso-.045*cair,.043*onda-.15*cair,.021*onda-1.49*cair);
    pescoco.rotation.x=(andar?.12+.047*Math.sin(a+.62):0)+.30*arm+.20*boteDoFocinho+.17*cair;
    cabeca.rotation.set(-.46*pescoco.rotation.x+.17*pouso+.18*cair,
      andar?.084*Math.sin(a-.84):-.26*cair,-.33*corpo.rotation.z);
    maxilar.rotation.x=.57*boteDoFocinho+.13*cair;
    cauda.rotation.set(andar?.12*Math.sin(a-.53):-.21*ar+.40*cair,.31*onda-.37*arm+.52*cair,.18*ar+.31*cair);
    for(const {l,orelha,lua,olho,metal} of lados){
      orelha.rotation.set((andar?.11*Math.sin(a+l*.91):0)+.38*arm+.29*pouso+.61*cair,0,l*(.07*onda+.28*cair));
      lua.rotation.set(.12*l*onda+.44*apagar,l*(.13*onda+.49*boteDoFocinho-.32*apagar),l*.23*apagar);
      olho.scale.y=1-.95*apagar;
      if(metal instanceof Mesh && metal.material instanceof MeshStandardMaterial){
        metal.material.emissiveIntensity=(.14+.38*boteDoFocinho)*(1-apagar);
      }
    }
    patas.forEach(({l,frente,perna,joelho,pe},i)=>{
      const fase=a+(l<0?0:Math.PI)+(frente?1.42:0);
      const altura=andar?Math.max(0,Math.sin(fase)):0,passo=andar?Math.cos(fase):0;
      const ceder=morte?s(t,frente?.22:.09,frente?1.06:.83):0;
      perna.position.y=apoios[i][0];
      perna.rotation.set(-.35*passo+(frente?.20:-.36)*arm+(frente?-.79:.60)*ar+.29*pouso+(frente?-1.36:1.48)*ceder,
        l*.12*ceder,(l>0?-.46:-.12)*ceder);
      joelho.rotation.x=.42*altura+.28*arm+(frente?.72:-.51)*ar-.38*pouso+(frente?.64:-.65)*ceder;
      joelho.rotation.z=(l>0?-.99:-.22)*ceder;
      pe.rotation.x=andar?-(perna.rotation.x+joelho.rotation.x)*(1-.54*altura):.23*ar-.28*ceder;
      if(andar||ataque){
        pe.updateWorldMatrix(true,true);
        const alvo=g.getWorldPosition(v).y+apoios[i][1]+.105*altura**1.5+(frente?.13:.22)*ar;
        perna.position.y+=(alvo-caixa.setFromObject(pe,true).min.y)/(Math.cos(corpo.rotation.x)*Math.cos(corpo.rotation.z));
      }
    });
    if(morte){
      corpo.updateWorldMatrix(true,true);
      const delta=g.getWorldPosition(v).y+chao-caixa.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,delta)+Math.min(0,delta)*s(t,1.16,1.81);
    }
  };
}
