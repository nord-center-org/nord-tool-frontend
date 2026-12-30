import {BoxGeometry,Color,CylinderGeometry,Float32BufferAttribute,TorusGeometry} from "three";
import type {BancadaMob} from "./malhasBestiario.ts";
export type P=[number,number,number];
export const cobre="#a76343",verde="#5d9685",ferro="#4c4748",pele="#745647",corda="#ab8c66",pedra="#655e57",osso="#d5bf9f";
export function viga(m:BancadaMob,p:P,s:P,c=pedra,rx=0,rz=0){
 const o=m.malha(new BoxGeometry(...s),c,p);o.rotation.set(rx,0,rz);return o;
}
export function aroCobre(m:BancadaMob,p:P,r:number,t:number,c=ferro,rx=0,ry=0){
 const o=m.malha(new TorusGeometry(r,t,8,24),c,p);o.rotation.set(rx,ry,0);return o;
}
export function placaCobre(m:BancadaMob,p:P,[w,h,d]:P,rx=0,rz=0,n=6){
 const g=new CylinderGeometry(.74,1,1,n,4),a=g.getAttribute("position"),cores:number[]=[];
 const metal=new Color("#c78555"),oxido=new Color("#5f9d8b");
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   a.setXYZ(i,x*(1+.068*Math.sin(z*8+y*4)),y+.060*Math.sin(x*5+z*4),z);
   const t=(1+Math.cos(x*9+z*7+y*11))/2;
   const c=metal.clone().lerp(oxido,t**2.8*.86);cores.push(c.r,c.g,c.b);
 }
 g.setAttribute("color",new Float32BufferAttribute(cores,3));g.computeVertexNormals();
 const o=m.malha(g,"#fff0da",p);o.scale.set(w,h,d);o.rotation.set(rx,.12,rz);
 o.material.roughness=.51;return o;
}
