import {BoxGeometry,CylinderGeometry,TorusGeometry} from "three";
import type {BancadaMob} from "./malhasBestiario.ts";
export type P=[number,number,number];
export const cobre="#a96d4e", esmalte="#338381", ferro="#343f46", fuligem="#212b2e", louca="#d7d4bb", brasas="#ff8751";
export function placa(m:BancadaMob,p:P,s:P,c=ferro,rx=0,rz=0){
 const o=m.malha(new BoxGeometry(...s),c,p);o.rotation.set(rx,0,rz);return o;
}
export function tubo(m:BancadaMob,p:P,r:number,h:number,c=cobre,rx=0,rz=0){
 const o=m.malha(new CylinderGeometry(r,r,h,14),c,p);o.rotation.set(rx,0,rz);return o;
}
export function flange(m:BancadaMob,p:P,r:number,t:number,c=cobre,rx=0,ry=0){
 const o=m.malha(new TorusGeometry(r,t,8,24),c,p);o.rotation.set(rx,ry,0);
}
export function lente(m:BancadaMob,[x,y,z]:P,r:number,tinta="#91e2d1"){
 flange(m,[x,y,z],r,.19*r,ferro);
 m.ovo(tinta,[x,y,z+.014],[r*.80,r*.80,r*.11],0,true);
 m.ovo(fuligem,[x+.056*r,y,z+.12*r],[r*.29,r*.59,r*.072]);
 m.ovo(louca,[x-.23*r,y+.26*r,z+.14*r],[r*.11,r*.105,r*.037]);
}
export function rebites(m:BancadaMob,[x,y,z]:P,r:number,n=8){
 for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n;
   tubo(m,[x+r*Math.cos(a),y+r*Math.sin(a),z],r*.101,r*.14,louca,Math.PI/2);
 }
}
