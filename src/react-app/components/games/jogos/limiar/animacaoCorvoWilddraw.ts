import { Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_CORVO={Caminhada:1.24,Ataque:2.03,Morte:2.21} as const;

export function controlarCorvo(g:Group){
  const achar=(n:string)=>g.getObjectByName("corvo:"+n);
  const corpo=achar("corpo"),cabeca=achar("cabeca"),mira=achar("mira"),aro=achar("aro");
  const lados=[-1,1].map(l=>({l,asa:achar("asa:"+l)!,punho:achar("punho:"+l)!,cauda:achar("cauda:"+l)!,garra:achar("garra:"+l)!,
    penas:Array.from({length:6},(_,i)=>achar("pena:"+l+":"+i)!)}));
  if(!corpo||!cabeca||!mira||!aro||lados.some(a=>!a.asa||!a.punho||!a.cauda||!a.garra||a.penas.some(p=>!p)))return undefined;
  const brilhos=new Set<MeshStandardMaterial>();
  for(const grupo of [mira,cabeca])grupo.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0)brilhos.add(o.material);});
  const base=corpo.position.clone(),origem=new Vector3(),b=new Box3();
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(tempo,0),a=TAU*t/TEMPOS_CORVO.Caminhada;
    const voo=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const visar=ataque?s(t,.08,.68)*(1-s(t,.91,1.15)):0;
    const pulso=ataque?s(t,.72,.92)*(1-s(t,.96,1.18)):0;
    const recuo=ataque?s(t,.88,1.01)*(1-s(t,1.09,1.55)):0;
    const estol=morte?s(t,.08,.45)*(1-s(t,.66,1.13)):0;
    const descer=morte?s(t,.31,1.30):0,soltar=morte?s(t,.66,1.81):0;
    const apagar=morte?s(t,.25,1.27):0;
    const flap=voo?Math.sin(a):0;
    corpo.position.set(base.x+.049*flap+.15*descer,base.y+(voo?.068*Math.sin(a-.66):0)+.055*visar-.05*recuo-.90*descer,
      base.z+.061*visar-.14*recuo+.065*descer);
    corpo.rotation.set(.058*flap+.14*visar-.19*recuo+.13*soltar,
      .061*flap+.24*estol-.32*soltar,.073*flap+.44*estol-.19*soltar);
    cabeca.rotation.set(-.08*flap-.19*visar+.18*recuo+.21*soltar,.12*flap+.29*soltar,-.058*flap-.16*soltar);
    mira.rotation.set(-.21*visar+.10*recuo,0,0);
    aro.rotation.set(.19*flap+.32*visar,.58*(voo?Math.sin(a-.22):0)-.37*visar,
      (voo?-.34*Math.sin(a):0)+1.16*visar+.89*pulso-.29*soltar);
    aro.scale.setScalar(1+.20*pulso);
    for(const material of brilhos)material.emissiveIntensity=(.38+.87*visar+1.22*pulso)*(1-apagar);
    for(const {l,asa,punho,cauda,garra,penas} of lados){
      const f=voo?Math.sin(a+l*.09):0;
      const atraso=voo?Math.sin(a-.48+l*.09):0;
      asa.rotation.set(.073*f-.11*visar+.23*soltar,l*(.075*atraso+.18*visar+.73*soltar),
        l*(.38*f-.13*visar+.28*recuo+(l>0?.44:-.31)*estol-(l<0?.67:.44)*soltar));
      punho.rotation.set(.095*atraso-.17*visar+.30*soltar,l*(.18*atraso+.42*soltar),l*(.23*atraso+.11*recuo-(l<0?.24:.09)*soltar));
      cauda.rotation.set(.19*atraso+.28*visar-.32*recuo+.29*soltar,l*(.09*flap-.25*soltar),-.10*flap);
      garra.rotation.set(.11*atraso-.27*visar-1.40*descer,l*.24*soltar,0);
      penas.forEach((pena,i)=>{
        const fase=voo?Math.sin(a-.41-i*.17+l*.1):0;
        pena.rotation.set(.075*fase+.18*soltar,l*(.13*fase-.03*i*soltar),l*(.07*fase-.20*soltar*(i/5)));
      });
    }
    if(morte){
      corpo.updateWorldMatrix(true,true);
      const falta=g.getWorldPosition(origem).y+.024-b.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,falta)+Math.min(0,falta)*s(t,1.23,2.07);
    }
  };
}
