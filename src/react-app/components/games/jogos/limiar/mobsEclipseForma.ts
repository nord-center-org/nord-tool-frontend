import * as T from "three";
import type { BancadaMob } from "./malhasBestiario.ts";
export const ROXO="#615076",PEDRA="#414052",SOMBRA="#2a2536",VIOLETA="#bd8cdd",LAT="#b78c57",OSSO="#c0ada5",CARVAO="#1c1a27";
export const SIM=[-1,1] as const;
export function placa(m:BancadaMob,p:[number,number,number],s:[number,number,number],cor=PEDRA,a=0){
  const o=m.malha(new T.CylinderGeometry(.74,1,1,6,1),cor,p);o.scale.set(...s);o.rotation.z=a;return o;
}
export function selo(m:BancadaMob,x:number,y:number,z:number,r:number,cor=LAT){
  m.malha(new T.TorusGeometry(r,r*.095,7,26),cor,[x,y,z]);
  m.gema(VIOLETA,[x,y,z+.014],[r*.34,r*.44,r*.14]);
}
export function lua(m:BancadaMob,x:number,y:number,z:number,r:number){
  const forma=new T.Shape();forma.moveTo(0,r);
  forma.bezierCurveTo(-r*1.47,r*.73,-r*1.37,-r,0,-r);
  forma.bezierCurveTo(-r*.68,-r*.53,-r*.68,r*.52,0,r);
  return m.malha(new T.ExtrudeGeometry(forma,{depth:r*.16,bevelEnabled:true,bevelSize:r*.033,bevelThickness:r*.039,bevelSegments:1,steps:1,curveSegments:13}),LAT,[x,y,z]);
}
export function mascara(m:BancadaMob,x:number,y:number,z:number,r:number){
  const medida=[r*.78,r*1.05,r*.36] as [number,number,number];
  m.rocha(OSSO,[x,y,z],medida,.14);
  for(const l of SIM){
    m.ovo(CARVAO,[x+l*r*.355,y+r*.075,z+r*.30],[r*.23,r*.128,r*.05]).rotation.z=l*.24;
    m.ovo(VIOLETA,[x+l*r*.355,y+r*.078,z+r*.345],[r*.12,r*.062,r*.031],0,true);
  }
}
