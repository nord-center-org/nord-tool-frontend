import { Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_SARCOFAGO={Caminhada:1.92,Ataque:2.19,Morte:2.46} as const;

export function controlarSarcofago(g:Group){
  const achar=(n:string)=>g.getObjectByName("sarcofago:"+n);
  const corpo=achar("corpo"),tampa=achar("tampa");
  const lados=[-1,1].map(l=>({l,perna:achar("perna:"+l)!,joelho:achar("joelho:"+l)!,pe:achar("pe:"+l)!,
    ombro:achar("ombro:"+l)!,cotovelo:achar("cotovelo:"+l)!,mao:achar("mao:"+l)!}));
  const luz=["nucleo","fissura"].flatMap(n=>{
    const m=achar(n);return m instanceof Mesh&&m.material instanceof MeshStandardMaterial?[m.material]:[];
  });
  if(!corpo||!tampa||lados.some(a=>!a.perna||!a.joelho||!a.pe||!a.ombro||!a.cotovelo||!a.mao))return undefined;
  const base=corpo.position.clone(),v=new Vector3(),b=new Box3();
  g.updateWorldMatrix(true,true);
  const chao=b.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;
  const piso=lados.map(({perna,pe})=>[perna.position.y,b.setFromObject(pe,true).min.y-g.getWorldPosition(v).y]);
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(tempo,0),a=t*TAU/TEMPOS_SARCOFAGO.Caminhada;
    const andar=mov==="Caminhada",atacar=mov==="Ataque",morrer=mov==="Morte";
    const armar=atacar?s(t,.08,.72)*(1-s(t,.79,1.06)):0;
    const esmagar=atacar?s(t,.77,1.02)*(1-s(t,1.13,1.96)):0;
    const tranco=atacar?s(t,1.00,1.06)*(1-s(t,1.10,1.36)):0;
    const ceder=morrer?s(t,.14,.86):0,cair=morrer?s(t,.62,1.77):0;
    const soltar=morrer?s(t,.16,1.67):0,escuro=morrer?s(t,.79,1.90):0;
    const onda=andar?Math.sin(a):0;
    const aterrissar=andar?(1-Math.abs(Math.sin(a)))**7:0;
    corpo.position.set(base.x+.056*onda+.045*cair,
      base.y-.021*aterrissar+.038*armar-.144*esmagar-.11*ceder-.33*cair,
      base.z-.06*armar+.145*esmagar+.28*cair);
    corpo.rotation.set(.047*onda-.20*armar+.36*esmagar+.031*tranco+1.52*cair,.073*onda+.18*cair,-.08*onda+.22*cair);
    tampa.rotation.y=-(andar?.033+.038*Math.sin(2*a+.82):0)-.78*armar-.17*esmagar-.53*soltar+.45*cair;
    tampa.rotation.x=.023*tranco+.17*cair;
    for(const material of luz)material.emissiveIntensity=(.24+.90*armar+.34*esmagar)*(1-escuro);
    lados.forEach(({l,perna,joelho,pe,ombro,cotovelo,mao},i)=>{
      const fase=a+(l>0?Math.PI:0),suspenso=andar?Math.max(0,Math.sin(fase)):0,passo=andar?Math.cos(fase):0;
      const atraso=atacar&&l<0?s(t,.52,.68)*(1-s(t,.89,1.20)):0;
      perna.position.y=piso[i][0];
      perna.rotation.set(-.31*passo+.16*armar-.44*esmagar+.70*ceder-.35*cair,0,l*(.15*esmagar+.45*ceder));
      joelho.rotation.x=.41*suspenso+.47*esmagar-.91*ceder+.53*cair;
      pe.rotation.x=-(perna.rotation.x+joelho.rotation.x)*(1-.34*suspenso)*(1-cair);
      ombro.rotation.set(.20*passo-1.09*armar-1.04*esmagar+.11*atraso+.91*cair,
        l*(.26*armar-.29*esmagar-.53*cair),l*(.11*armar+.49*cair));
      cotovelo.rotation.x=-.18*armar+.26*esmagar-.22*atraso+.29*cair;
      mao.rotation.x=.24*armar-.09*esmagar+.28*cair;
      if(andar||atacar){
        pe.updateWorldMatrix(true,true);
        const falta=g.getWorldPosition(v).y+piso[i][1]+.086*suspenso**1.6-b.setFromObject(pe,true).min.y;
        perna.position.y+=falta/(Math.cos(corpo.rotation.x)*Math.cos(corpo.rotation.z));
      }
    });
    if(morrer||atacar){
      corpo.updateWorldMatrix(true,true);
      const falta=g.getWorldPosition(v).y+chao-b.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,falta)+(morrer?Math.min(0,falta)*s(t,1.36,2.23):0);
    }
  };
}
