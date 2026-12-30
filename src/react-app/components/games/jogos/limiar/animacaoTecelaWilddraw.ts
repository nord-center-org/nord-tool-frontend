import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_TECELA={Caminhada:.86,Ataque:1.13,Morte:1.42} as const;
const suave=T.MathUtils.smoothstep;
export function controlarTecela(obj:T.Group){
  const parte=(id:string)=>obj.getObjectByName("aranha-estufa:"+id);
  const corpo=parte("corpo"),frente=parte("frente"),esq=parte("presa:-1"),dir=parte("presa:1");
  if(!corpo||!frente||!esq||!dir)return;
  const pernas=[-1,1].flatMap(s=>Array.from({length:4},(_,i)=>{
    const coxa=parte("coxa:"+s+":"+i),joelho=parte("joelho:"+s+":"+i);
    return {s,i,coxa,joelho,origem:coxa?.position.clone()};
  }));
  if(pernas.some(p=>!p.coxa||!p.joelho||!p.origem))return;
  const pernasRig=pernas.map(p=>({s:p.s,i:p.i,coxa:p.coxa!,joelho:p.joelho!,origem:p.origem!}));
  const origem=corpo.position.clone(),volume=new T.Box3(),piso=new T.Vector3();
  const chaoLocal=volume.setFromObject(obj,true).min.y-obj.getWorldPosition(piso).y;
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo);
    const locomocao=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const w=locomocao?t*Math.PI*2/TEMPOS_TECELA.Caminhada:0;
    const preparar=ataque?suave(t,0,.30)*(1-suave(t,.31,.47)):0;
    const bote=ataque?suave(t,.31,.48)*(1-suave(t,.55,.94)):0;
    const pinça=ataque?suave(t,.40,.52)*(1-suave(t,.65,.97)):0;
    const impacto=morte?suave(t,0,.12)*(1-suave(t,.14,.28)):0;
    const cair=morte?suave(t,.12,.66):0;
    const recolher=morte?suave(t,.23,1.14):0;
    corpo.position.copy(origem);corpo.position.y+=(locomocao?.015*(1-Math.cos(w*2)):0)+.074*preparar-.038*bote+.086*impacto-.32*cair;
    corpo.position.z+=-.085*preparar+.23*bote-.047*cair;
    corpo.rotation.set(-.36*preparar+.23*bote+.22*impacto-.21*cair,0,.58*cair+(locomocao?.035*Math.sin(w):0));
    frente.rotation.x=-.19*preparar+.21*bote-.24*cair;
    esq.rotation.y=-.48*preparar+.43*pinça+.11*cair;
    dir.rotation.y=.48*preparar-.43*pinça-.11*cair;
    for(const {s,i,coxa,joelho,origem:base} of pernasRig){
      const fase=w+((i+(s===1?1:0))%2)*Math.PI-i*.12;
      const suspensa=locomocao?Math.max(0,Math.sin(fase))**2:0;
      const frente=i===0?1:i===1?.42:0;
      const dobra=morte?suave(t,.24+i*.037,.94+i*.07):0;
      coxa.position.copy(base);
      coxa.position.y+=.072*suspensa+.077*preparar*frente-.15*cair;
      coxa.position.z+=.11*bote*(frente+.15)-.043*preparar*(1-frente);
      coxa.rotation.set(0,s*((locomocao?.29*Math.cos(fase):0)-.38*bote*frente+.16*recolher*(1.5-i)),s*(.13*suspensa+.41*preparar*frente+.53*dobra));
      joelho.rotation.set(.10*bote*frente+.21*dobra,0,s*(-.13*suspensa-.53*preparar*frente-1.13*dobra));
    }
    if(morte){
      // Levanta somente o necessário para apoiar a carapaça quando as patas recolhem.
      const chao=obj.getWorldPosition(piso).y+chaoLocal;
      corpo.position.y+=Math.max(0,chao-volume.setFromObject(corpo,true).min.y);
      for(const {coxa} of pernasRig)coxa.position.y+=Math.max(0,chao-volume.setFromObject(coxa,true).min.y);
    }
  };
}
