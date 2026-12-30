import { Box3,MathUtils,Mesh,Quaternion,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
import { curvaSerpe,deformarSerpe,EIXO_SERPE,ELOS_SERPE,type PontoSerpe } from "./modeloSerpeWilddraw.ts";

export const TEMPOS_SERPE={Caminhada:2.04,Ataque:1.64,Morte:2.12} as const;
const s=MathUtils.smoothstep, TAU=2*Math.PI;
const encolhida:PontoSerpe[]=[
  [-.29,.12,.71],[-.58,.16,.45],[-.49,.21,-.21],[.1,.24,-.57],[.6,.25,-.25],[.60,.29,.30],
  [.27,.36,.55],[-.07,.52,.24],[-.20,.87,-.12],[.02,1.27,-.35],[.18,1.58,-.31],[.11,1.67,-.11],
];
const bote:PontoSerpe[]=[
  [-.29,.12,.71],[-.58,.16,.45],[-.49,.21,-.21],[.1,.24,-.57],[.63,.26,-.28],[.59,.33,.15],
  [.17,.38,.31],[-.14,.49,.15],[-.17,.75,.08],[.03,1.00,.27],[.08,1.16,.64],[.079,1.24,.97],
];
const recolha:PontoSerpe[]=[
  [-.29,.12,.71],[-.58,.16,.45],[-.49,.21,-.21],[.1,.24,-.57],[.6,.26,-.22],[.55,.33,.39],
  [.17,.39,.55],[-.16,.53,.23],[-.16,.85,-.13],[.17,1.20,-.18],[.25,1.50,.025],[.15,1.62,.20],
];
const morta:PontoSerpe[]=[
  [-.35,.065,.76],[-.66,.09,.47],[-.56,.115,-.22],[.04,.132,-.65],[.59,.151,-.34],[.64,.16,.23],
  [.25,.188,.55],[-.16,.21,.40],[-.19,.20,.08],[.07,.192,-.08],[.35,.183,.11],[.56,.187,.37],
];

export function controlarSerpe(g:Group){
  const buscar=(n:string)=>g.getObjectByName("serpe:"+n);
  const corpo=buscar("corpo"),cabeca=buscar("cabeca"),boca=buscar("mandibula"),fole=buscar("fole");
  const elos=Array.from({length:ELOS_SERPE},(_,i)=>buscar("elo:"+i)!);
  if(!corpo||!cabeca||!boca||!(fole instanceof Mesh)||elos.some(e=>!e))return undefined;
  const curva=curvaSerpe(),repouso=curva.getTangent(1),tangente=new Vector3(),caixa=new Box3(),piso=new Vector3();
  const centro=corpo.position.clone(),giro=new Quaternion(),frente=new Vector3(0,0,1),prumo=new Vector3(0,1,0),fimCabeca=new Quaternion();
  const quadros=[EIXO_SERPE,encolhida,bote,recolha,EIXO_SERPE],tempos=[0,.53,.71,1.10,1.64];
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=TAU*t/TEMPOS_SERPE.Caminhada;
    const locomocao=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const eixo=curva.points;
    const choque=morte?(s(t,.02,.18)-s(t,.18,.54)):0;
    const fim=morte?s(t,.20,1.37):0,queda=morte?s(t,.33,1.43):0;
    let k=tempos.findIndex(v=>v>t);
    if(k<1)k=4;
    const f=s(t,tempos[k-1],tempos[k]);
    eixo.forEach((p,i)=>{
      const [x,y,z]=EIXO_SERPE[i],h=i/(eixo.length-1);
      if(locomocao){
        const onda=Math.sin(a-h*TAU),cauda=Math.sin(a-h*TAU+.74),peso=1-h;
        p.set(x+.14*onda*peso,y+.035*cauda*peso+.045*onda*h,
          z+.145*cauda*peso+.05*Math.sin(a-.6)*h);
      }else if(ataque){
        const a=quadros[k-1][i],b=quadros[k][i];
        p.set(MathUtils.lerp(a[0],b[0],f),MathUtils.lerp(a[1],b[1],f),MathUtils.lerp(a[2],b[2],f));
      }else if(morte){
        const [mx,my,mz]=morta[i], soltar=s(fim,(1-h)*.48,1);
        const sacudir=Math.sin((h-1.2)*13+t*29)*Math.pow(1-fim,2)*choque*.16;
        const rebote=(s(t,.95,1.10)-s(t,1.10,1.38))*.09*h;
        p.set(MathUtils.lerp(x,mx,soltar)+.15*h*choque+sacudir,MathUtils.lerp(y,my,soltar)+rebote,
          MathUtils.lerp(z,mz,soltar)-.17*h*choque);
      }else p.set(x,y,z);
    });
    corpo.position.copy(centro);

    cabeca.position.copy(eixo[eixo.length-1]);
    curva.getTangent(1,tangente);
    cabeca.quaternion.setFromUnitVectors(repouso,tangente);
    giro.setFromAxisAngle(frente,locomocao?.09*Math.sin(a-.29):.34*queda);
    cabeca.quaternion.multiply(giro);
    if(morte){
      fimCabeca.setFromAxisAngle(prumo,Math.atan2(tangente.x,tangente.z));
      cabeca.quaternion.slerp(fimCabeca,queda*.91);
    }
    boca.rotation.x=ataque?.65*s(t,.38,.63)*(1-s(t,.69,.81))+
      .21*(s(t,.85,.95)-s(t,.96,1.23)):morte?.23*choque+.16*queda:0;
    if(morte&&fim>.5){
      cabeca.updateWorldMatrix(true,true);
      const corrigir=Math.max(0,-caixa.setFromObject(cabeca,true).min.y+g.getWorldPosition(piso).y)*s(fim,.5,.98);
      cabeca.position.y+=corrigir;
      eixo.at(-1)!.y+=corrigir;
      eixo.at(-2)!.y+=corrigir*.5;
    }
    deformarSerpe(curva,fole.geometry,elos);
    if(morte){
      corpo.updateWorldMatrix(true,true);
      const delta=g.getWorldPosition(piso).y-caixa.setFromObject(corpo,true).min.y;
      corpo.position.y+=Math.max(delta,0)+Math.min(delta,0)*s(t,1.43,1.92);
    }
  };
}
