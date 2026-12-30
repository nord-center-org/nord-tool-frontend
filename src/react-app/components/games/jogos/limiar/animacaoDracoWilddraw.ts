import { Box3,IcosahedronGeometry,MathUtils,Mesh,MeshBasicMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
import { EIXO_VITRAL_L } from "./mobsGeadaChefes.ts";

export const TEMPOS_DRACO={Caminhada:2.06,Ataque:2.48,Morte:2.38} as const;
const s=MathUtils.smoothstep,TAU=2*Math.PI;
export function controlarDraco(g:Group){
  const p=(n:string)=>g.getObjectByName("draco:"+n);
  const corpo=p("corpo"),peito=p("peito"),pescoco=p("pescoco"),cabeca=p("cabeca"),boca=p("mandibula");
  const cauda=p("cauda"),pontaCauda=p("ponta-cauda"),nucleo=p("nucleo"),origem=p("origem-sopro");
  const asas=[-1,1].map(l=>({l,asa:p("asa:"+l)!,vitral:p("vitral:"+l)!,eixo:EIXO_VITRAL_L.clone().multiply(new Vector3(l,1,1))}));
  const pernas=[-1,1].flatMap(l=>[false,true].map(frente=>{
    const k=(frente?"frente:":"tras:")+l;
    return {l,frente,perna:p("perna:"+k)!,joelho:p("joelho:"+k)!,pata:p("pata:"+k)!};
  }));
  if(!corpo||!peito||!pescoco||!cabeca||!boca||!cauda||!pontaCauda||!origem||
    !(nucleo instanceof Mesh)||!nucleo.material.isMeshStandardMaterial||
    asas.some(a=>!a.asa||!a.vitral)||pernas.some(a=>!a.perna||!a.joelho||!a.pata))return undefined;
  g.updateWorldMatrix(true,true);
  const pos=corpo.position.clone(),caixa=new Box3(),v=new Vector3(),piso=caixa.setFromObject(corpo,true).min.y-g.getWorldPosition(v).y;
  const basePernas=pernas.map(({perna,pata})=>[perna.position.y,caixa.setFromObject(pata,true).min.y-g.getWorldPosition(v).y]);
  const emis=nucleo.material.emissive.clone(),cor=nucleo.material.color.clone(),mat=nucleo.material;
  const geom=new IcosahedronGeometry(1,0),origemLocal=new Vector3(),eixo=new Vector3(),lateral=new Vector3(),alto=new Vector3();
  const sopro=Array.from({length:19},(_,i)=>{
    const c=i*.37;
    const o=new Mesh(geom,new MeshBasicMaterial({color:i%3===0?"#f2fbff":i%2===0?"#77d5ee":"#b6ecff",transparent:true,depthWrite:false}));
    o.name="draco:geada:"+i;o.position.copy(pos);o.scale.setScalar(0);o.visible=false;g.add(o);
    return {o,corredor:Math.sin(c*12.3),variante:Math.cos(c*9.31),inicio:.86+i*.034};
  });
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=t*TAU/TEMPOS_DRACO.Caminhada;
    const andar=mov==="Caminhada",atacar=mov==="Ataque",morrer=mov==="Morte";
    const inspirar=atacar?s(t,.06,.77)*(1-s(t,.81,1.10)):0;
    const jato=atacar?s(t,.76,1.02)*(1-s(t,1.52,1.99)):0;
    const falhar=morrer?s(t,.06,.46):0,tombar=morrer?s(t,.31,1.52):0,assentar=morrer?s(t,1.48,2.32):0;
    const vacilo=morrer?.13*Math.sin(t*14)*falhar*(1-tombar):0;
    const cadencia=andar?Math.sin(a):0,passo=andar?Math.cos(2*a):0;
    corpo.position.set(pos.x+.046*cadencia-.24*tombar,pos.y+.025*passo-.65*tombar+.028*assentar,
      pos.z-.088*inspirar+.085*jato+.09*tombar);
    corpo.rotation.set(.035*passo-.13*inspirar+.13*jato+.24*tombar,.09*cadencia-.15*tombar,.039*cadencia+vacilo+.84*tombar-.13*assentar);
    peito.rotation.set(-.10*inspirar+.052*jato-.06*tombar,-.065*cadencia,-.036*cadencia-.16*tombar);
    pescoco.rotation.set(.064*passo-.28*inspirar+.21*jato+.61*tombar,-.069*cadencia+.21*tombar,-.255*tombar);
    cabeca.rotation.set(-.034*passo+.19*inspirar-.26*jato+.18*tombar,.12*cadencia+.08*jato+.20*tombar,.35*tombar);
    boca.rotation.x=.13*inspirar+.59*jato+.17*falhar-.11*assentar;
    cauda.rotation.set(.05*cadencia+.67*tombar,.23*cadencia-.14*inspirar+.56*tombar,-.05*tombar);
    pontaCauda.rotation.y=andar?.36*Math.sin(a-.82):.21*jato-.27*tombar;
    pontaCauda.rotation.z=.20*tombar;
    nucleo.scale.set(.118*(1+.24*inspirar),.201*(1+.19*inspirar),.053*(1+.18*inspirar));
    mat.emissive.copy(emis).multiplyScalar((1-.997*falhar)*(1+2.8*inspirar+1.2*jato));
    mat.color.copy(cor).multiplyScalar(1-.80*falhar);
    asas.forEach(({l,asa,vitral,eixo})=>{
      const atraso=morrer?s(t,l>0?.52:.32,l>0?1.56:1.29):0;
      asa.rotation.set(.08*l*cadencia+.22*atraso,l*(-.08*cadencia-.16*inspirar+1.24*atraso),
        l*(.10*cadencia+.28*inspirar+.12*jato+.50*atraso-.18*assentar));
      vitral.quaternion.setFromAxisAngle(eixo,l*(.15*cadencia-.23*inspirar+.12*jato-.82*atraso));
    });
    pernas.forEach(({l,frente,perna,joelho,pata},i)=>{
      const fase=a-(frente?0:Math.PI)-(l>0?Math.PI:0)+(frente?.12:0);
      const elevar=andar?Math.max(0,Math.sin(fase)):0;
      const ir=andar?Math.cos(fase):0;
      const ceder=morrer?s(t,l<0?.26:.52,l<0?.92:1.35):0;
      perna.position.y=basePernas[i][0];
      perna.rotation.set(.28*ir-.18*elevar-.17*inspirar-.53*ceder,
        l*(.06*elevar+.20*ceder),l*(.10*elevar+(l<0?2.27:.93)*ceder));
      joelho.rotation.x=.70*elevar+.33*inspirar+1.05*ceder;
      pata.rotation.set(-.6*perna.rotation.x-.46*joelho.rotation.x+.40*ceder,0,l*.16*ceder-.39*corpo.rotation.z);
      if(mov&&!morrer){
        pata.updateWorldMatrix(true,true);
        perna.position.y+=(g.getWorldPosition(v).y+basePernas[i][1]+.119*elevar**1.7-caixa.setFromObject(pata,true).min.y)/
          (Math.cos(corpo.rotation.x)*Math.cos(corpo.rotation.z));
      }
    });
    if(morrer){
      corpo.updateWorldMatrix(true,true);
      const delta=g.getWorldPosition(v).y+piso-caixa.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(0,delta)+Math.min(0,delta)*s(t,1.52,2.22);
    }
    if(atacar){
      origem.getWorldPosition(origemLocal);g.worldToLocal(origemLocal);
      eixo.set(0,1.512,1.70);origem.parent!.localToWorld(eixo);g.worldToLocal(eixo);
      eixo.sub(origemLocal).normalize();lateral.set(1,0,0);alto.set(0,1,0);
    }
    for(const {o,corredor,variante,inicio} of sopro){
      const dt=t-inicio,vida=.44+(variante+1)*.07;
      o.visible=atacar&&dt>=0&&dt<vida;
      if(!o.visible){o.scale.setScalar(0);o.material.opacity=0;continue;}
      const f=dt/vida,largura=f*(.18+.16*f);
      o.position.copy(origemLocal).addScaledVector(eixo,.07+1.00*f)
        .addScaledVector(lateral,corredor*largura).addScaledVector(alto,variante*largura*.52-.22*f*f);
      o.rotation.set(f*4,corredor*f*6,variante*f*5);
      const k=(.022+.032*f)*(1-s(f,.59,1));o.scale.set(k,k*1.1,k*2.8);
      o.material.opacity=.83*s(f,0,.10)*(1-s(f,.60,1));
    }
  };
}
