import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_BESOURO={Caminhada:.64,Ataque:1.09,Morte:1.35} as const;
type Estado=[number,number,number,number,number,number,number];
type Chave=[number,...Estado];
// Deslocamento, inclinação, carapaça, antenas e recolhimento das patas.
const neutro:Estado=[0,0,0,0,0,0,0];
const investida:Chave[]=[
  [0,...neutro],[.19,-.05,-.07,.25,0,.08,-.29,-.15],
  [.37,-.07,-.16,.34,0,.16,-.53,-.23],
  [.48,.08,.23,-.22,0,.34,.42,.52],
  [.57,.03,.28,-.14,-.02,.18,.26,.29],
  [.78,-.02,.13,.09,-.03,.05,-.18,-.03],
  [1.09,...neutro],
];
const virar:Chave[]=[
  [0,...neutro],[.16,.025,-.07,.18,.14,.10,-.32,.08],
  [.39,.095,-.15,.09,.62,.26,-.20,.28],
  [.66,.32,-.18,-.07,1.70,.37,.19,.52],
  [.92,.116,-.18,-.02,2.83,.13,.34,.72],
  [1.13,.096,-.18,0,3.15,.05,.41,.86],
  [1.35,.075,-.18,0,Math.PI,.025,.40,.88],
];
function ler(t:number,keys:Chave[]):Estado{
  const i=keys.findIndex(k=>t<k[0]);
  if(i===0)return neutro;
  if(i<0)return keys[keys.length-1].slice(1) as Estado;
  const a=keys[i-1],b=keys[i],f=(t-a[0])/(b[0]-a[0]),s=f*f*(3-2*f);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],s)) as Estado;
}
export function controlarBesouro(obj:T.Group){
  const parte=(n:string)=>obj.getObjectByName("besouro:"+n);
  const corpo=parte("corpo"),cabeca=parte("cabeca");
  if(!corpo||!cabeca)return undefined;
  const y0=corpo.position.y;
  const lados=[-1,1].map(s=>({s,antena:parte("antena:"+s),asa:parte("elitro:"+s),
    pernas:[0,1,2].map(i=>({i,coxa:parte("coxa:"+s+":"+i),pe:parte("pe:"+s+":"+i)}))}));
  return (mov:MovimentoMob|undefined,t=0)=>{
    const fase=t*2*Math.PI/TEMPOS_BESOURO.Caminhada;
    const [h,z,passo,tombo,abrir,sentir,fechar]=mov==="Ataque"?ler(t,investida):mov==="Morte"?ler(t,virar):neutro;
    const anda=mov==="Caminhada",agoniza=mov==="Morte"&&t>.58&&t<1.22;
    corpo.position.set(0,y0+h+(anda?.014*Math.sin(2*fase):0),z);
    corpo.rotation.set(passo*.52,anda?.065*Math.sin(fase):0,tombo+(anda?.029*Math.sin(fase):0));
    cabeca.rotation.set(passo*.48,anda?.11*Math.sin(fase-.9):0,0);
    for(const {s,antena,asa,pernas} of lados){
      if(asa){asa.rotation.y=s*abrir*.32;asa.rotation.z=s*abrir;}
      if(antena)antena.rotation.set(sentir+(anda?.18*Math.sin(fase*2+s):0),s*(abrir*.22+(anda?.18*Math.cos(fase+s):0)),0);
      for(const {i,coxa,pe} of pernas){
        const f=fase+((i+(s===1?1:0))%2)*Math.PI;
        const levanta=anda?Math.max(0,Math.sin(f)):0;
        const front=i===0?1:i===1?.37:-.46;
        const tremor=agoniza?.08*Math.sin(38*t+i*3+s)*(1-(t-.58)/.64):0;
        if(coxa)coxa.rotation.set(0,s*((anda?.32*Math.cos(f):passo*.48*front)+fechar*.43)+tremor,
          s*(levanta*.21+fechar*.41));
        if(pe)pe.rotation.set(-levanta*.17+passo*front*.54,0,-s*(levanta*.20+fechar*.86));
      }
    }
  };
}
