import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_MARIPOSA={Caminhada:.67,Ataque:1.48,Morte:1.59} as const;

// Altura, avanço, cabeceio, rolagem, abertura, batida, abdome, patas, luz.
type Estado=[number,number,number,number,number,number,number,number,number];
type Chave=[number,...Estado];
const neutro:Estado=[0,0,0,0,0,0,0,0,.8];
const sopro:Chave[]=[
  [0,...neutro],[.20,.09,-.055,.13,.04,.07,.65,.38,.17,1.20],
  [.48,.185,-.16,.22,-.04,.15,.90,.58,.30,1.90],
  [.61,.12,.11,-.28,0,-.39,.3,-.23,.34,2.21],
  [.75,.03,.19,-.19,.015,-.17,.63,-.36,.29,1.00],
  [.96,.035,.145,.016,.04,.11,.83,-.10,.12,.61],
  [1.22,.054,.061,.035,0,-.015,.43,.03,.05,.68],[1.48,...neutro],
];
const cair:Chave[]=[
  [0,...neutro],[.17,.04,-.045,-.19,.13,.07,.91,.19,.17,.65],
  [.40,-.031,-.11,.07,.43,.28,.65,.29,.48,.44],
  [.59,-.17,-.17,.23,.42,.49,.38,.35,.66,.24],
  [.83,-.449,-.23,.34,.23,1.03,.12,.51,.82,.072],
  [1.10,-.577,-.23,.12,.12,1.19,.03,.56,.87,0],
  [1.34,-.599,-.24,.03,.09,1.36,0,.47,.89,0],
  [1.59,-.604,-.24,.01,.08,1.37,0,.44,.91,0],
];
function ler(t:number,keys:Chave[]):Estado{
  const i=keys.findIndex(k=>t<k[0]);
  if(i<=0)return i===0?neutro:keys[keys.length-1].slice(1) as Estado;
  const a=keys[i-1],b=keys[i],x=(t-a[0])/(b[0]-a[0]),s=x*x*(3-2*x);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],s)) as Estado;
}
export function controlarMariposa(obj:T.Group){
  const parte=(n:string)=>obj.getObjectByName("mariposa:"+n);
  const corpo=parte("corpo"),cabeca=parte("cabeca"),abdome=parte("abdome"),lanterna=parte("lanterna");
  if(!corpo||!cabeca||!abdome)return undefined;
  const y0=corpo.position.y;
  const luz=lanterna instanceof T.Mesh&&lanterna.material instanceof T.MeshStandardMaterial?lanterna.material:undefined;
  const corViva=luz?.color.clone(),corApagada=new T.Color("#70512d");
  const lados=[-1,1].map(s=>({s,asa:parte("asa:"+s),pos:parte("posterior:"+s),antena:parte("antena:"+s),
    pernas:[0,1,2].map(i=>parte("perna:"+s+":"+i))}));
  const graos=Array.from({length:9},(_,i)=>parte("grao:"+i));
  const plumagem=graos[0] instanceof T.Mesh&&graos[0].material instanceof T.MeshBasicMaterial?graos[0].material:undefined;
  return (mov:MovimentoMob|undefined,t0=0)=>{
    const t=Math.max(0,t0),voa=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
    const [y,z,inclina,rola,abre,bate,enco,fecha,brilho]=ataca?ler(t,sopro):morre?ler(t,cair):neutro;
    const f=t*2*Math.PI/TEMPOS_MARIPOSA.Caminhada,b=f*2;
    corpo.position.set(voa?.059*Math.sin(f):.21*rola,y0+y+(voa?.085*Math.sin(f)+.022*Math.cos(b):0),z);
    corpo.rotation.set(inclina+(voa?.097*Math.sin(f-.6):0),voa?.068*Math.sin(f):-.2*rola,rola+(voa?.10*Math.cos(f):0));
    cabeca.rotation.set(enco*-.51+(voa?.054*Math.cos(f-.5):0),0,-rola*.21);
    abdome.rotation.set(enco+(voa?.17*Math.sin(f-.75):0),-.24*rola,0);
    if(luz&&corViva){luz.emissiveIntensity=brilho;luz.color.copy(corViva).lerp(corApagada,morre?1-T.MathUtils.clamp(brilho/.8,0,1):0);}
    for(const {s,asa,pos,antena,pernas} of lados){
      const flapa=voa?.51:bate*.57,assim=morre?s*.16*rola:0;
      if(asa)asa.rotation.set(-.23*abre+flapa*.19*Math.cos(b),s*((morre?.66:.29)*abre+flapa*.23*Math.cos(b)),s*(flapa*Math.sin(b)-(morre?.37:.88)*abre+assim));
      if(pos)pos.rotation.set(.38*abre+flapa*.25*Math.cos(b-.66),s*(-.29*abre+flapa*.23*Math.sin(b-.66)),s*(flapa*.77*Math.sin(b-.66)-(morre?.27:.60)*abre+assim));
      if(antena)antena.rotation.set(enco*.84+(voa?.14*Math.sin(b-.9):0),s*(fecha*.24+.062*flapa*Math.sin(b+s)),s*fecha*.38);
      pernas.forEach((p,i)=>{if(p)p.rotation.set(fecha*(.70+i*.21)+.106*flapa*Math.cos(b-i*.45),0,-s*fecha*.48);});
    }
    const q=ataca?T.MathUtils.clamp((t-.60)/.54,0,1):0,soltou=q>0&&q<1;
    if(plumagem)plumagem.opacity=soltou?.84*Math.sin(Math.PI*Math.pow(q,.64)):0;
    graos.forEach((p,i)=>{
      if(!p)return;
      p.visible=soltou;
      if(!soltou){p.position.copy(corpo.position);p.scale.setScalar(0);return;}
      const a=i*2.39996,ranhura=.22+.07*(i%3),dist=.50+.62*q;
      p.position.set(Math.cos(a)*ranhura*q,1.04+Math.sin(a)*ranhura*q-.21*q+.048*Math.sin(i),dist+.077*(i%4)*q);
      p.scale.setScalar((.017+(i%4)*.006)*(1+.83*q));
    });
  };
}
