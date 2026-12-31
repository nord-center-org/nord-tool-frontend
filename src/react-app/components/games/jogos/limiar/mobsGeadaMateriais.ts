import * as T from "three";
import type { BancadaMob } from "./malhasBestiario.ts";
export const ACO="#516d78",COBRE="#ae7856",GELO="#76b8cc",NEVE="#d9eced",AZUL="#428196",LENTE="#adf4fa",ESC="#263c48",AMBAR="#ffc77e";
export const LADOS=[-1,1] as const;
type V=[number,number,number];
export function placaGeada(m:BancadaMob,p:V,s:V,cor=GELO,angulo=0){
  const mesh=m.malha(new T.CylinderGeometry(.7,1,1,6,1),cor,p);mesh.scale.set(...s);mesh.rotation.set(.15,angulo,-.18);return mesh;
}
export function aroGeada(m:BancadaMob,p:V,r:number,g=.032,cor=COBRE){
  return m.malha(new T.TorusGeometry(r,g,8,26),cor,p);
}
export function rebites(m:BancadaMob,p:V,r:number,n=6){
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n;m.ovo(COBRE,[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]],[.029,.029,.022]);}
}
export function sinoGeada(m:BancadaMob,p:V,s:number){
  const perfil=[[.04,.32],[.20,.27],[.24,.19],[.28,.06],[.38,0],[.38,-.05],[.30,-.065],[.23,.10],[.16,.22],[.04,.26]];
  const b=m.malha(new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r,y)),20),COBRE,p);b.scale.setScalar(s);
  m.ovo(AMBAR,[p[0],p[1]-.068*s,p[2]],[.10*s,.12*s,.10*s],0,true);
  aroGeada(m,[p[0],p[1]+.31*s,p[2]],.07*s,.014);
}
