import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

// Um salto com coleta e extensão das patas, em vez de um passo alternado.
type Pose=[number,number,number,number,number,number,number,number,number,number];
type Quadro=[number,...Pose];
const repouso:Pose=[0,0,0,0,0,0,0,0,0,0];
// Altura, avanço, inclinação, tombamento, coxa, calcanhar, ombro, pulso, cabeça, orelhas.
const saltos:Quadro[]=[
  [0,...repouso],[.13,0,0,.10,0,-.31,.36,.23,-.24,.06,.21],
  [.23,.02,0,-.23,0,.51,-.26,-.48,.18,.13,.43],
  [.33,.14,0,-.13,0,.30,-.40,-.39,.27,.07,.55],
  [.42,.15,0,.18,0,-.41,.48,-.18,-.17,-.16,.38],
  [.53,.025,0,.24,0,-.59,.56,-.25,.18,-.13,-.08],
  [.64,0,0,.05,0,-.21,.20,.11,-.10,.05,-.26],
  [.78,...repouso],
];
const investida:Quadro[]=[
  [0,...repouso],[.20,0,-.083,.15,0,-.46,.49,.36,-.23,.12,.28],
  [.33,0,-.12,.13,0,-.51,.56,.38,-.34,.16,.62],
  [.46,.16,.19,-.19,0,.61,-.36,-.59,.36,.10,.71],
  [.55,.13,.38,.16,0,.29,-.49,-.49,.25,-.29,.83],
  [.66,0,.42,.25,0,-.40,.38,-.38,.29,-.16,.44],
  [.80,0,.21,.08,0,-.29,.28,.20,-.25,.06,-.15],
  [1.12,...repouso],
];
const queda:Quadro[]=[
  [0,...repouso],[.13,.046,-.04,-.26,.13,.32,-.15,-.21,.21,.15,.21],
  [.30,0,-.10,-.14,.60,.45,-.14,-.43,.39,.14,.34],
  [.54,0,-.15,.12,1.20,-.42,.43,.42,-.65,.27,.89],
  [.71,0,-.16,.18,1.45,-.52,.53,.49,-.73,.31,1.10],
  [.89,0,-.16,.18,1.40,-.52,.53,.49,-.73,.32,1.04],
  [1.29,0,-.16,.18,1.41,-.52,.53,.49,-.73,.33,1.02],
];
export const TEMPOS_LEBRE={Caminhada:.78,Ataque:1.12,Morte:1.29} as const;
function amostrar(t:number,quadros:Quadro[]):Pose{
  const i=quadros.findIndex(q=>q[0]>t);
  if(i<0)return quadros[quadros.length-1].slice(1) as Pose;
  const a=quadros[i-1],b=quadros[i],w=T.MathUtils.smoothstep(t,a[0],b[0]);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],w)) as Pose;
}

export function controlarLebre(obj:T.Group){
  const parte=(id:string)=>obj.getObjectByName("lebre-neve:"+id);
  const tronco=parte("tronco"),cabeca=parte("cabeca"),cauda=parte("cauda");
  const juntas=[-1,1].map(s=>({s,coxa:parte("coxa:"+s),pe:parte("pe:"+s),ombro:parte("ombro:"+s),mao:parte("mao:"+s),orelha:parte("orelha:"+s)}));
  if(!tronco||!cabeca||!cauda||juntas.some(o=>!o.coxa||!o.pe||!o.ombro||!o.mao||!o.orelha))return;
  const origem=tronco.position.clone(),volume=new T.Box3(),mundo=new T.Vector3();
  const piso=volume.setFromObject(obj,true).min.y-obj.getWorldPosition(mundo).y;
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo);
    const p=mov==="Caminhada"?amostrar(t%TEMPOS_LEBRE.Caminhada,saltos):mov==="Ataque"?amostrar(t,investida):mov==="Morte"?amostrar(t,queda):repouso;
    const [y,z,tx,tz,coxa,pe,ombro,mao,cab,orelhas]=p;
    tronco.position.copy(origem);tronco.position.z+=z;tronco.rotation.set(tx,0,tz);
    cabeca.rotation.x=cab;cauda.rotation.x=tx*.76;
    for(const j of juntas){
      const s=j.s;
      j.coxa!.rotation.set(coxa+s*.10*tz,0,s*.06*tz);
      j.pe!.rotation.x=pe;
      j.ombro!.rotation.set(ombro-s*.12*tz,0,-s*.06*tz);
      j.mao!.rotation.x=mao;
      j.orelha!.rotation.set(orelhas*(s===1?.88:1),0,s*(.13*Math.abs(orelhas)+.16*tz));
    }
    // Pés no solo na compressão e aterrissagem; o arco usa a altura livre.
    if(mov){
      const chao=obj.getWorldPosition(mundo).y+piso;
      tronco.position.y+=chao-volume.setFromObject(tronco,true).min.y+y;
    }
  };
}
