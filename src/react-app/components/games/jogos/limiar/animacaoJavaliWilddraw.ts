import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_JAVALI={Caminhada:1.03,Ataque:1.42,Morte:1.68} as const;

// Altura, avanço, inclinação, tombo, cabeça, passada dianteira e traseira, cardos.
type Pose=[number,number,number,number,number,number,number,number];
type Chave=[number,...Pose];
const repouso:Pose=[0,0,0,0,0,0,0,0];
const carga:Chave[]=[
  [0,...repouso],[.21,.016,-.065,.08,-.02,.17,-.21,.07,.16],
  [.41,.01,-.17,.105,0,.22,.17,-.26,.22],
  [.52,.013,-.19,.03,.025,.23,.04,.21,.31],
  [.69,.115,.33,-.16,.035,-.04,-.36,.46,-.33],
  [.79,.073,.54,-.14,-.025,-.43,.23,-.24,-.09],
  [.91,.049,.59,.16,-.04,.075,-.18,.13,.19],
  [1.08,.027,.39,.13,.015,.17,-.17,.055,.09],[1.42,...repouso],
];
const queda:Chave[]=[
  [0,...repouso],[.19,.02,-.04,-.09,.035,-.21,-.09,-.12,.16],
  [.44,.031,-.083,.19,.20,.17,.44,.12,.11],
  [.68,-.01,-.12,.21,.53,.19,.52,.35,-.12],
  [.93,-.18,-.15,.06,1.12,-.06,.55,.55,.26],
  [1.11,-.108,-.155,-.04,1.51,-.11,.53,.64,.38],
  [1.32,-.109,-.158,-.06,1.44,-.18,.46,.59,.31],
  [1.68,-.10,-.16,-.04,1.50,-.17,.51,.60,.36],
];
function ler(t:number,keys:Chave[]):Pose{
  const i=keys.findIndex(k=>t<k[0]);
  if(i<=0)return i===0?repouso:keys[keys.length-1].slice(1) as Pose;
  const a=keys[i-1],b=keys[i],f=(t-a[0])/(b[0]-a[0]),s=f*f*(3-2*f);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],s)) as Pose;
}
export function controlarJavali(obj:T.Group){
  const parte=(n:string)=>obj.getObjectByName("javali:"+n);
  const tronco=parte("tronco"),cabeca=parte("cabeca");
  if(!tronco||!cabeca)return undefined;
  const y0=tronco.position.y,z0=tronco.position.z;
  const lados=[-1,1].map(s=>({s,orelha:parte("orelha:"+s),
    pernas:["f","t"].map(id=>({frente:id==="f",anca:parte(id+":anca:"+s),canela:parte(id+":canela:"+s),casco:parte(id+":casco:"+s)}))}));
  const cardos=Array.from({length:7},(_,i)=>parte("cardo:"+i));
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
    const f=t*2*Math.PI/TEMPOS_JAVALI.Caminhada;
    const [y,z,inclina,tombo,baixo,passoF,passoT,cerdas]=ataca?ler(t,carga):morre?ler(t,queda):repouso;
    tronco.position.set(-.15*tombo,y0+y+(anda?.024*Math.sin(2*f-.35):0),z0+z);
    tronco.rotation.set(inclina+(anda?.043*Math.sin(2*f):0),anda?.03*Math.sin(f):0,tombo+(anda?.035*Math.cos(f):0));
    cabeca.rotation.set(baixo+(anda?.065*Math.sin(2*f-.55):0),morre?.21*tombo:anda?.049*Math.cos(f):0,-tombo*.22);
    for(const {s,orelha,pernas} of lados){
      if(orelha)orelha.rotation.set(cerdas*.64+(anda?.085*Math.sin(2*f-s):0),s*baixo*.29,tombo*.13);
      for(const {frente,anca,canela,casco} of pernas){
        const fase=f+(s===1?0:Math.PI)+(frente?0:Math.PI-.47);
        const swing=anda?Math.cos(fase):0,levanta=anda?Math.pow(Math.max(0,Math.sin(fase)),2):0;
        const passo=(frente?passoF:passoT)*(s===-1?1:ataca?.78:.85);
        if(anca){
          anca.position.y=.53+levanta*.066;
          anca.rotation.set(swing*(frente?.25:.29)+passo,0,morre?s*tombo*(s===-1?-.57:.17):0);
        }
        if(canela)canela.rotation.x=-swing*.075-levanta*.42+(frente?-1:1)*passo*(morre?.87:.36);
        if(casco)casco.rotation.x=-swing*.155+levanta*.18-passo*(morre?.34:.46);
      }
    }
    cardos.forEach((j,i)=>{if(j)j.rotation.set(cerdas*(.64+i*.064)+(anda?.083*Math.sin(2*f-i*.48):0),0,-tombo*.093);});
  };
}
