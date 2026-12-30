import { BoxGeometry, CylinderGeometry, TorusGeometry } from "three";
import type {BancadaMob} from "./malhasBestiario.ts";
export type P=[number,number,number];
export const madeira=["#956547","#634c3e","#b58a63","#765943"];
export const ferro="#465458", bronze="#a2754a", verdete="#497468", marfim="#d9c4a2", lodo="#25464a", coral="#bb6457";
export function tabua(m:BancadaMob,p:P,s:P,rx=0,ry=0,rz=0,i=0){
  const obj=m.malha(new BoxGeometry(...s),madeira[i%madeira.length],p);
  obj.rotation.set(rx,ry,rz);return obj;
}
export function aro(m:BancadaMob,p:P,r:number,t:number,c=ferro,rx=0){
  const obj=m.malha(new TorusGeometry(r,t,8,24),c,p);obj.rotation.x=rx;return obj;
}
export function pino(m:BancadaMob,p:P,r:number,c=bronze){
  const o=m.malha(new CylinderGeometry(r,r,.035,8),c,p);o.rotation.x=Math.PI/2;
}
export function cracas(m:BancadaMob,p:P,k=1){
  const [x,y,z]=p;
  for(let i=0;i<5;i++){
    const a=i*2.4,r=(.045+.017*(i%3))*k;
    const c:P=[x+Math.cos(a)*.14*k,y+Math.sin(a)*.10*k,z+i*.009*k];
    m.rocha(i%2?marfim:"#99897a",c,[r,r*1.05,r*.62],a);
    aro(m,[c[0],c[1],c[2]+r*.52],r*.5,r*.19,marfim);
  }
}
export function casco(m:BancadaMob,y:number,z:number,w:number,d:number,n=9){
  // Quatro fiadas longitudinais convergem para a quilha.
  for(const lado of [-1,1]) for(let i=0;i<n;i++){
    const t=i/(n-1),x=lado*w*(.12+t*.88);
    const h=y-t*t*w*.29, l=d*(1-.60*t**3);
    tabua(m,[x,h,z],[w/n*1.22,w*.12,l],0,0,-lado*t*.47,i);
    for(const e of [-1,1])pino(m,[x,h+w*.055,z+e*l*.35],w*.018);
  }
  for(const dz of [-.24,.24])m.galho(ferro,[[-w,y-w*.23,z+dz*d,w*.034],[-w*.58,y-w*.067,z+dz*d,w*.038],[0,y+w*.075,z+dz*d,w*.040],[w*.60,y-w*.067,z+dz*d,w*.038],[w,y-w*.23,z+dz*d,w*.034]],6);
}
