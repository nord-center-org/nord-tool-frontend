import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_MANDRAGORA={Caminhada:1.22,Ataque:1.72,Morte:1.89} as const;

// Altura, avanço, inclinação, tombo, boca, braços, raízes, copa.
type Estado=[number,number,number,number,number,number,number,number];
type Chave=[number,...Estado];
const neutro:Estado=[0,0,0,0,0,0,0,0];
const grito:Chave[]=[
  [0,...neutro],[.21,-.035,-.045,.12,.06,.14,.32,.12,.19],
  [.51,-.056,-.15,-.29,.08,.38,.69,.18,.30],
  [.68,.069,.095,.27,-.01,1,.1,.06,-.52],
  [.82,.041,.119,.24,-.035,.91,.08,.055,-.35],
  [1.01,.045,.094,.19,.01,.81,.052,.047,-.18],
  [1.21,-.023,.01,.08,.03,.44,.18,.07,.18],
  [1.48,-.035,-.025,-.02,-.035,.095,.11,.03,.06],[1.72,...neutro],
];
const seca:Chave[]=[
  [0,...neutro],[.23,.04,-.046,-.16,.075,.22,.25,.06,.21],
  [.50,-.042,-.093,.14,.19,.41,.44,.17,.42],
  [.82,-.105,-.13,.24,.51,.25,.32,.51,.66],
  [1.14,-.12,-.18,.23,.90,.01,.12,.75,.88],
  [1.43,-.14,-.20,.16,1.02,0,.065,.83,.98],
  [1.89,-.14,-.20,.15,1.04,0,.05,.85,1.03],
];
function ler(t:number,keys:Chave[]):Estado{
  const i=keys.findIndex(k=>t<k[0]);
  if(i<=0)return i===0?neutro:keys[keys.length-1].slice(1) as Estado;
  const a=keys[i-1],b=keys[i],x=(t-a[0])/(b[0]-a[0]),s=x*x*(3-2*x);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],s)) as Estado;
}
export function controlarMandragora(obj:T.Group){
  const parte=(n:string)=>obj.getObjectByName("mandragora:"+n);
  const tronco=parte("tronco"),face=parte("face"),boca=parte("boca");
  if(!tronco||!face||!boca)return undefined;
  const y0=tronco.position.y,abertura0=boca.scale.y;
  const lados=[-1,1].map(s=>({s,haste:parte("haste:"+s),ramal:parte("ramal:"+s),escora:parte("escora:"+s),
    ramagem:[0,1,2].map(i=>({i,raiz:parte("raiz:"+s+":"+i),ponta:parte("ponta:"+s+":"+i),folha:parte("folha:"+s+":"+i)}))}));
  return (mov:MovimentoMob|undefined,t0=0)=>{
    const t=Math.max(0,t0),anda=mov==="Caminhada",morre=mov==="Morte",ataca=mov==="Ataque";
    const f=t*2*Math.PI/TEMPOS_MANDRAGORA.Caminhada;
    const [y,z,inclina,tombo,abre,braco,recolhe,copa]=ataca?ler(t,grito):morre?ler(t,seca):neutro;
    const onda=ataca&&t>.68&&t<1.18?Math.sin((t-.68)*40)*(1-(t-.68)/.50):0;
    tronco.position.set(-tombo*.19,y0+y+(anda?.03*Math.sin(2*f):0),z);
    tronco.scale.setScalar(1-(morre?.34*recolhe:0));
    tronco.rotation.set(inclina+(anda?.075*Math.cos(2*f):0),anda?.06*Math.sin(f):0,tombo+(anda?.082*Math.cos(f):0));
    face.rotation.set(-inclina*.48+.035*onda,0,-tombo*.30);
    boca.scale.y=abertura0*(1+abre*2.5+.29*onda);
    for(const {s,haste,ramal,escora,ramagem} of lados){
      if(haste)haste.rotation.set(-braco*.80-(morre?.88*recolhe:0)+(anda?.24*s*Math.cos(f-.5):0),s*(braco*.43+abre*.46),s*(braco*.24+(morre?-1.5:.35)*recolhe));
      if(ramal)ramal.rotation.set(-.54*copa+s*.065*onda,0,s*recolhe*.48);
      if(escora)escora.rotation.set(copa*.29,0,-s*recolhe*.42);
      for(const {i,raiz,ponta,folha} of ramagem){
        const fase=f+i*.86+(s<0?Math.PI:0);
        const ondaRaiz=anda?Math.sin(fase):0,levanta=anda?Math.max(0,Math.cos(fase)):0;
        if(raiz){
          raiz.position.y=.42+(anda?.083*levanta*levanta:0)-(morre?.155*recolhe:0);
          raiz.position.z=-.26+i*.205+(anda?.07*ondaRaiz:z*.37);
          raiz.rotation.set(ondaRaiz*.12+recolhe*(i===0?.39:i===2?-.38:.07),s*(ondaRaiz*.23-recolhe*.82),s*(-levanta*.10+(morre?.44:-.39)*recolhe));
        }
        if(ponta)ponta.rotation.set(recolhe*.31-ondaRaiz*.10,0,s*(-levanta*.21+(morre?1:-1)*recolhe*.84));
        if(folha)folha.rotation.set(copa*.51+onda*.10+(anda?.19*Math.sin(fase-.35):0),s*(copa*.24+.065*onda),-s*copa*.83);
      }
    }
  };
}
