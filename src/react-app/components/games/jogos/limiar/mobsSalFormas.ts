import {Color,CylinderGeometry,Float32BufferAttribute,TorusGeometry} from "three";
import type {BancadaMob} from "./malhasBestiario.ts";
export type P=[number,number,number];
export const sal="#e2d5bd",rosa="#b47b73",cinza="#807f88",sombra="#574951",seda="#a3a0a8";
export function camada(m:BancadaMob,p:P,[w,h,d]:P,rz=0,ry=0,lados=6){
 const geo=new CylinderGeometry(.78,1,1,lados,14),v=geo.getAttribute("position"),cores:number[]=[];
 const tons=["#dacdb4","#a9776b","#817d84","#c4b6a4","#ece3cf"].map(c=>new Color(c));
 for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i),onda=Math.sin(x*4+z*3),n=Math.floor((y+.50+.038*onda)*10+.27*Math.cos(z*4));
   const des=1+.10*Math.sin(y*36+x*7-z*5);v.setXYZ(i,x*des+.12*y,y+Math.sin(x*5+z*2)*.034,z*des);
   const c=tons[((n%5)+5)%5];cores.push(c.r,c.g,c.b);
 }
 geo.setAttribute("color",new Float32BufferAttribute(cores,3));geo.computeVertexNormals();
 const obj=m.malha(geo,"#fff9ed",p);obj.scale.set(w,h,d);obj.rotation.set(0,ry,rz);return obj;
}
export function crista(m:BancadaMob,p:P,k=1){
 for(let i=0;i<5;i++)camada(m,[p[0]+(i-2)*.078*k,p[1]+.049*(i%3)*k,p[2]+.044*Math.cos(i)*k],[.053*k,(.115+.053*(i%3))*k,.050*k],(i-2)*.35,i,4);
}
export function anelSal(m:BancadaMob,p:P,r:number,t:number,c=sal,rx=0){
 const o=m.malha(new TorusGeometry(r,t,9,27),c,p);o.rotation.x=rx;
}
