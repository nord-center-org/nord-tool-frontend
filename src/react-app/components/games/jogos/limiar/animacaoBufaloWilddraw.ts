import { Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_BUFALO={Caminhada:1.84,Ataque:2.12,Morte:2.39} as const;

export function controlarBufalo(g:Group){
  const achar=(n:string)=>g.getObjectByName("bufalo:"+n);
  const tronco=achar("tronco"),peitoral=achar("peitoral"),cabeca=achar("cabeca"),crescente=achar("crescente");
  const patas=[-1,1].flatMap(l=>[false,true].map(frente=>{
    const id=l+":"+(frente?"f":"t");return {l,frente,perna:achar("perna:"+id)!,joelho:achar("joelho:"+id)!,casco:achar("casco:"+id)!};
  }));
  const placas=[-1,1].flatMap(l=>[0,1,2,3].map(i=>({l,i,placa:achar("placa:"+l+":"+i)!})));
  if(!tronco||!peitoral||!cabeca||patas.some(a=>!a.perna||!a.joelho||!a.casco)||placas.some(a=>!a.placa))return undefined;
  const base=tronco.position.clone(),v=new Vector3(),b=new Box3();
  g.updateWorldMatrix(true,true);
  const chao=b.setFromObject(tronco,true).min.y-g.getWorldPosition(v).y;
  const apoios=patas.map(({perna,casco})=>[perna.position.y,b.setFromObject(casco,true).min.y-g.getWorldPosition(v).y]);
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(tempo,0),a=t*TAU/TEMPOS_BUFALO.Caminhada;
    const andar=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const armar=ataque?s(t,.04,.49)*(1-s(t,.66,.91)):0;
    const raspar=ataque?s(t,.22,.37)*(1-s(t,.47,.58)):0;
    const avanco=ataque?s(t,.65,1.01)*(1-s(t,1.08,1.94)):0;
    const chifrada=ataque?s(t,.87,1.08)*(1-s(t,1.16,1.57)):0;
    const joelhos=morte?s(t,.08,.58):0,tombo=morte?s(t,.45,1.51):0;
    const repouso=morte?s(t,1.29,2.18):0,onda=andar?Math.sin(a):0;
    tronco.position.set(base.x+.041*onda+.19*tombo,
      base.y-(andar?.022+.015*Math.cos(2*a):0)-.045*armar+.027*chifrada-.22*joelhos-.21*tombo,
      base.z-.076*armar+.32*avanco+.077*joelhos);
    tronco.rotation.set(.041*onda+.075*armar-.065*chifrada+.275*joelhos*(1-repouso)+.035*repouso,
      -.048*onda-.17*tombo,-.047*onda-1.38*tombo);
    peitoral.rotation.x=.036*onda+.15*armar-.082*chifrada+.21*joelhos-.14*repouso;
    cabeca.rotation.set((andar?.036*Math.cos(a+.6):0)+.30*armar-.29*chifrada+.24*joelhos-.29*repouso,.055*onda-.12*tombo,.72*tombo);
    if(crescente instanceof Mesh&&crescente.material instanceof MeshStandardMaterial)
      crescente.material.emissiveIntensity=(.14+.31*armar+.38*chifrada)*(1-repouso);
    placas.forEach(({l,i,placa})=>{
      placa.rotation.z=l*((andar?.08*Math.sin(a-i*.51):0)+.23*armar*(1-i*.17)+.19*chifrada-.19*repouso);
    });
    patas.forEach(({l,frente,perna,joelho,casco},i)=>{
      const fase=a+(l<0?0:Math.PI)+(frente?0:2.24);
      const passo=andar?Math.cos(fase):0,levantar=andar?Math.max(0,Math.sin(fase)):0;
      const cavar=l<0&&frente?raspar:0;
      const soltar=morte?s(t,frente?.08:.28,frente?.79:1.13):0;
      perna.position.y=apoios[i][0];
      perna.rotation.set(-.24*passo-.24*cavar+(frente?-.23:.38)*avanco+
        (frente?-.58:.68)*soltar+(l<0?(frente?1.05:-.93):(frente?-.64:.62))*tombo,
        0,(l>0?-.84:.25)*tombo);
      joelho.rotation.x=.37*levantar+.47*cavar+.34*avanco+(frente?1.18:-.78)*soltar;
      joelho.rotation.z=(l>0?-.68:.24)*tombo;
      casco.rotation.x=-(perna.rotation.x+joelho.rotation.x)*(1-.35*levantar)*(1-tombo)+.21*cavar;
      if(andar||ataque){
        casco.updateWorldMatrix(true,true);
        const alvo=g.getWorldPosition(v).y+apoios[i][1]+.074*levantar**1.55+.105*cavar+
          (ataque&&frente?.045*chifrada:0);
        perna.position.y+=(alvo-b.setFromObject(casco,true).min.y)/(Math.cos(tronco.rotation.x)*Math.cos(tronco.rotation.z));
      }
    });
    if(morte||ataque){
      tronco.updateWorldMatrix(true,true);
      const falta=g.getWorldPosition(v).y+chao-b.setFromObject(tronco,true).min.y;
      tronco.position.y+=Math.max(0,falta)+(morte?Math.min(0,falta)*s(t,1.17,2.14):0);
    }
  };
}
