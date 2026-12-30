import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_CAO={Caminhada:.76,Ataque:1.12,Morte:1.48} as const;

// Opções da pose: altura, avanço, inclinação, queda lateral, cabeça, boca, flexão.
type Pose=[number,number,number,number,number,number,number];
type Chave=[number,...Pose];
const repouso:Pose=[0,0,0,0,0,0,0];
const mordida:Chave[]=[
  [0,...repouso],[.16,-.025,-.06,.13,.04,-.04,.12,.07],
  [.36,-.115,-.18,.21,.07,.035,.45,.23],
  [.52,.10,.37,-.14,-.035,-.05,.64,-.28],
  [.61,.025,.42,.075,-.055,.11,.025,-.05],
  [.78,-.07,.27,.16,-.032,.13,.07,.16],[1.12,...repouso],
];
const desabar:Chave[]=[
  [0,...repouso],[.18,.025,-.095,-.1,.10,-.26,.19,-.04],
  [.40,-.01,-.14,.19,.29,.12,.22,.31],
  [.69,-.161,-.23,.26,1.0,.31,.20,.52],
  [.89,-.266,-.25,.05,1.53,.22,.10,.76],
  [1.08,-.27,-.25,-.035,1.48,.19,.05,.66],
  [1.48,-.256,-.25,0,1.56,.21,.067,.74],
];
function interpolar(t:number,keys:Chave[]):Pose{
  const i=keys.findIndex(k=>t<k[0]);
  if(i<=0)return i===0?repouso:keys[keys.length-1].slice(1) as Pose;
  const a=keys[i-1],b=keys[i],f=(t-a[0])/(b[0]-a[0]),s=f*f*(3-2*f);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],s)) as Pose;
}
export function controlarCao(obj:T.Group){
  const parte=(n:string)=>obj.getObjectByName("cao:"+n);
  const corpo=parte("corpo"),cabeca=parte("cabeca"),boca=parte("mandibula"),cauda=parte("cauda");
  if(!corpo||!cabeca||!boca||!cauda)return undefined;
  const y0=corpo.position.y;
  const orelhas=[-1,1].map(s=>parte("orelha:"+s));
  const pernas=[-1,1].flatMap(s=>["f","t"].map(k=>{
    const id=k+":"+s;
    return {s,dianteira:k==="f",anca:parte("anca:"+id),joelho:parte("joelho:"+id),pe:parte("pe:"+id),solo:parte("solo:"+id)};
  }));
  const marca=new T.Vector3(),inversa=new T.Matrix4();
  function peMaisBaixo(){
    corpo!.updateWorldMatrix(true,true);
    inversa.copy(obj.matrixWorld).invert();
    let y=Infinity;
    for(const {solo} of pernas)if(solo)y=Math.min(y,marca.setFromMatrixPosition(solo.matrixWorld).applyMatrix4(inversa).y);
    return y;
  }
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),anda=mov==="Caminhada",morre=mov==="Morte";
    const fase=2*Math.PI*t/TEMPOS_CAO.Caminhada;
    const [y,z,inclina,tombo,cab,abre,flex]=mov==="Ataque"?interpolar(t,mordida):morre?interpolar(t,desabar):repouso;
    corpo.position.set(0,y0+y,z);
    corpo.rotation.set(inclina+(anda?.032*Math.sin(2*fase):0),anda?.032*Math.sin(fase):0,tombo+(anda?.024*Math.cos(fase):0));
    cabeca.rotation.set(cab+(anda?.075*Math.sin(2*fase-.8):0),morre?-.22*tombo:anda?.058*Math.sin(fase-.5):0,-tombo*.25);
    boca.rotation.x=abre;
    cauda.rotation.set(inclina*.62+flex*.38,anda?.19*Math.sin(fase-.85):-tombo*.43,flex*.28);
    orelhas.forEach((o,i)=>{if(o)o.rotation.set(-inclina*.75+(anda?.13*Math.sin(2*fase-.5-i*.5):0),(i===0?-1:1)*abre*.26,tombo*.22);});
    for(const {s,dianteira,anca,joelho,pe} of pernas){
      const f=fase+((s===1)===dianteira?0:Math.PI)+(dianteira?0:.18);
      const levanta=anda?Math.max(0,Math.sin(f)):0;
      const balanco=anda?Math.cos(f)*(dianteira?.31:.29):0;
      const dobra=levanta*levanta;
      const lado=morre?(s===-1?1:.64):1;
      if(anca)anca.rotation.set(balanco+flex*(dianteira?-.68:.83)*lado,0,s*flex*(morre?(s===-1?-1.55:.18):.22)*lado);
      if(joelho)joelho.rotation.x=(dianteira?1:-1)*(dobra*.59+flex*.83*lado);
      if(pe)pe.rotation.x=-balanco*.70+(dianteira?-1:1)*(dobra*.32+flex*.76*lado);
    }
    if(anda||mov==="Ataque"&&t>0&&t<TEMPOS_CAO.Ataque){
      const menor=peMaisBaixo();
      if(Number.isFinite(menor))corpo.position.y+=T.MathUtils.clamp(.024-menor,anda?-.11:0,.20);
    }
  };
}
