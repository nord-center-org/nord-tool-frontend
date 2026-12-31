import {Box3,MathUtils,Vector3,type Group} from "three";
import type {MovimentoMob} from "./tiposAnimacaoMobWilddraw.ts";
const s=MathUtils.smoothstep;
export const TEMPOS_SAPO_TABOA={Caminhada:1.31,Ataque:1.58,Morte:1.83} as const;
export function controlarSapoTaboa(g:Group){
  const p=(n:string)=>g.getObjectByName("sapo-taboa:"+n);
  const corpo=p("corpo"),cabeca=p("cabeca"),garganta=p("garganta"),boca=p("boca"),lingua=p("lingua");
  const lados=[-1,1].map(l=>({l,coxa:p("coxa:"+l)!,perna:p("perna:"+l)!,ombro:p("ombro:"+l)!,mao:p("mao:"+l)!}));
  if(!corpo||!cabeca||!garganta||!boca||!lingua||lados.some(o=>!o.coxa||!o.perna||!o.ombro||!o.mao))return undefined;
  const base=corpo.position.clone(),cabecaBase=cabeca.position.clone(),escala=garganta.scale.clone(),c=new Box3(),v=new Vector3(),altura=()=>{g.updateWorldMatrix(true,true);return c.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;};
  const piso=altura();
  return(mov:MovimentoMob|undefined,t=0)=>{
    t=Math.max(0,t);const andar=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
    const a=andar?t%TEMPOS_SAPO_TABOA.Caminhada:0;
    const comprime=andar?s(a,.03,.27)*(1-s(a,.29,.43)):0;
    const salto=andar?s(a,.27,.56)*(1-s(a,.63,.91)):0;
    const pouso=andar?s(a,.74,.90)*(1-s(a,.99,1.27)):0;
    const infla=ataca?s(t,.07,.46)*(1-s(t,.51,.83)):0;
    const disparo=ataca?s(t,.45,.64)*(1-s(t,.71,1.10)):0;
    const recuo=ataca?s(t,.59,.77)*(1-s(t,.90,1.49)):0;
    const ceder=morre?s(t,.08,.79):0,tombar=morre?s(t,.51,1.67):0;
    corpo.position.set(base.x+.13*tombar,base.y-.077*comprime+.25*salto-.061*pouso-.047*infla-.23*ceder,base.z-.045*comprime+.13*salto+.09*pouso+.07*disparo);
    corpo.rotation.set(.18*comprime-.30*salto+.19*pouso-.12*infla+.25*recuo+.21*ceder,0,-2.78*tombar);
    cabeca.position.copy(cabecaBase);cabeca.position.y-=.12*tombar;
    cabeca.rotation.set(-.16*comprime+.21*salto-.18*pouso+.17*infla-.19*disparo+.11*tombar,0,.14*tombar);
    garganta.scale.copy(escala).multiplyScalar(1+.62*infla);garganta.scale.y*=1-.30*ceder;
    boca.rotation.x=.29*disparo+.14*ceder;
    lingua.scale.set(.001+.999*disparo,.001+.999*disparo,.001+.999*disparo);
    lingua.rotation.x=.12*recuo;lingua.visible=disparo>.015;
    for(const {l,coxa,perna,ombro,mao} of lados){
      coxa.rotation.set(.51*comprime-.71*salto+.34*pouso+.73*ceder,l*(.14*comprime-.12*salto+.24*tombar),l*(.16*comprime-.17*salto-.31*tombar));
      perna.rotation.set(.60*comprime-1.20*salto+.31*pouso+1.09*ceder,0,l*.29*tombar);
      ombro.rotation.set(-.22*comprime-.51*salto+.25*pouso-.24*disparo+.88*ceder,0,l*(.18*pouso-.55*tombar));
      mao.rotation.set(.24*salto-.22*pouso+.55*tombar,0,l*.14*tombar);
    }
    corpo.position.y+=piso-altura()+.20*salto;
  };
}
