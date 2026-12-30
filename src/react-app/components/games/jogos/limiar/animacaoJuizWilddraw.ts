import { Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_JUIZ={Caminhada:1.62,Ataque:2.04,Morte:2.61} as const;

export function controlarJuiz(g:Group){
  const achar=(n:string)=>g.getObjectByName("juiz:"+n),corpo=achar("corpo"),capuz=achar("capuz"),lamina=achar("lamina");
  const lados=[-1,1].map(l=>({l,perna:achar("perna:"+l)!,joelho:achar("joelho:"+l)!,bota:achar("bota:"+l)!,
    ombro:achar("ombro:"+l)!,cotovelo:achar("cotovelo:"+l)!,pulso:achar("pulso:"+l)!,
    manto:Array.from({length:3},(_,i)=>achar("manto:"+l+":"+i)!)}));
  if(!corpo||!capuz||lados.some(a=>!a.perna||!a.joelho||!a.bota||!a.ombro||!a.cotovelo||!a.pulso||a.manto.some(m=>!m)))return undefined;
  const olhos=new Set<MeshStandardMaterial>();
  capuz.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0)olhos.add(o.material);});
  const base=corpo.position.clone(),caixa=new Box3(),v=new Vector3();
  g.updateWorldMatrix(true,true);
  const piso=caixa.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;
  const apoios=lados.map(({perna,bota})=>[perna.position.y,caixa.setFromObject(bota,true).min.y-g.getWorldPosition(v).y]);
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(tempo,0),a=TAU*t/TEMPOS_JUIZ.Caminhada;
    const andar=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const guardar=ataque?s(t,.09,.54)*(1-s(t,.67,.91)):0;
    const corte=ataque?s(t,.65,.86)*(1-s(t,.94,1.69)):0;
    const travar=ataque?s(t,.84,.97)*(1-s(t,1.04,1.35)):0;
    const joelho=morte?s(t,.09,.79):0,ceder=morte?s(t,.70,1.88):0,apagar=morte?s(t,.41,1.67):0;
    const onda=andar?Math.sin(a):0;
    corpo.position.set(base.x+.043*onda-.07*corte-.135*ceder,
      base.y+(andar?.02*Math.cos(2*a+.5):0)-.06*guardar-.076*travar-.23*joelho-.24*ceder,
      base.z-.05*guardar+.23*corte+.12*ceder);
    corpo.rotation.set(.042*onda-.08*guardar+.15*corte+.30*joelho+.09*ceder,
      .068*onda+.48*guardar-.61*corte+.25*ceder,-.076*onda+.12*guardar-.18*corte+1.47*ceder);
    capuz.rotation.set(-.052*onda+.16*guardar-.083*corte+.28*joelho+.14*ceder,-.22*guardar+.11*corte-.23*ceder,
      .042*onda-.16*ceder);
    for(const material of olhos)material.emissiveIntensity=(.72+.33*guardar)*(1-apagar);
    if(lamina instanceof Mesh&&lamina.material instanceof MeshStandardMaterial)
      lamina.material.emissiveIntensity=(.11+.72*guardar+1.04*corte)*(1-apagar);
    lados.forEach(({l,perna,joelho:art,bota,ombro,cotovelo,pulso,manto},i)=>{
      const f=a+(l>0?Math.PI:0),subir=andar?Math.max(0,Math.sin(f)):0,passo=andar?Math.cos(f):0;
      const dobrar=morte?s(t,l<0?.12:.30,l<0?.93:1.22):0;
      perna.position.y=apoios[i][0];
      perna.rotation.set(-.32*passo+.13*guardar+(l>0?-.35:.13)*corte-.79*dobrar+(l<0?.74:-.52)*ceder,
        0,l*(.09*corte+.35*ceder));
      art.rotation.x=.35*subir+.20*guardar+.39*travar+1.07*dobrar-.25*ceder;
      bota.rotation.x=-(perna.rotation.x+art.rotation.x)*(1-.44*subir)*(1-ceder);
      ombro.rotation.set(.15*passo+(l>0?-.79:-.26)*guardar+(l>0?-.35:.15)*corte+(l<0?.36:.58)*ceder,
        (l>0?.45:.28)*guardar+(l>0?-1.37:.35)*corte+l*.38*ceder,
        l*(.11*guardar+.13*corte)+(l<0?.73:.27)*ceder);
      cotovelo.rotation.x=(l>0?-.57:-.32)*guardar+(l>0?.37:-.19)*corte-(l<0?.81:.21)*ceder;
      pulso.rotation.set((l>0?-.19:0)*guardar+.24*travar+.12*ceder,
        (l>0?.24:0)*guardar-.29*corte+l*.32*ceder,l*(.31*guardar-.38*corte+.62*ceder));
      manto.forEach((faixa,k)=>{
        const atraso=andar?Math.sin(f-.36*k):0;
        faixa.rotation.set(-.11*atraso+.18*guardar+.35*corte-.16*ceder,
          l*(.046*atraso+.23*corte-.24*ceder),l*(.13*atraso+.21*corte-.36*ceder));
      });
      if(andar||ataque){
        bota.updateWorldMatrix(true,true);
        const falta=g.getWorldPosition(v).y+apoios[i][1]+.099*subir**1.5-caixa.setFromObject(bota,true).min.y;
        perna.position.y+=falta/(Math.cos(corpo.rotation.x)*Math.cos(corpo.rotation.z));
      }
    });
    if(morte||ataque){
      corpo.updateWorldMatrix(true,true);
      const falta=g.getWorldPosition(v).y+piso-caixa.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,falta)+(morte?Math.min(0,falta)*s(t,1.41,2.26):0);
    }
  };
}
