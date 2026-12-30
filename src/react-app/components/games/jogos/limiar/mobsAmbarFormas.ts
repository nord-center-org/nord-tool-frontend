import {BoxGeometry,Color,CylinderGeometry,Float32BufferAttribute,TorusGeometry} from "three";
import type {BancadaMob} from "./malhasBestiario.ts";
export type P=[number,number,number];
export const ferro="#444450",fuligem="#332b31",ocre="#a57552",brasa="#e3a74c",bronze="#9d6842",marfim="#ddd0af";
export function bloco(m:BancadaMob,p:P,s:P,cor=ferro,rx=0,rz=0){
 const o=m.malha(new BoxGeometry(...s),cor,p);o.rotation.set(rx,0,rz);return o;
}
export function boca(m:BancadaMob,p:P,r:number,t:number,c=bronze,rx=0,ry=0){
 const o=m.malha(new TorusGeometry(r,t,8,24),c,p);o.rotation.set(rx,ry,0);return o;
}
export function cilindro(m:BancadaMob,p:P,s:P,cor=ferro,rx=0,rz=0){
 const o=m.malha(new CylinderGeometry(s[0],s[1],s[2],12),cor,p);o.rotation.set(rx,0,rz);return o;
}
export function resina(m:BancadaMob,[x,y,z]:P,[w,h,d]:P,rz=0,ry=0){
 const geo=new CylinderGeometry(.62,.91,1,6,4),pos=geo.getAttribute("position"),cores:number[]=[];
 const c1=new Color("#743316"),c2=new Color("#fac266");
 for(let i=0;i<pos.count;i++){
   const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i),p=(b+.5);
   pos.setXYZ(i,a*(.87+Math.cos(i%7)*.054)+p*.17,b+.045*Math.sin(a*8+c),c);
   const linha=.32+.55*p+.13*Math.cos(a*22+c*14+b*27),cor=c1.clone().lerp(c2,Math.max(0,Math.min(1,linha)));
   cores.push(cor.r,cor.g,cor.b);
 }
 geo.setAttribute("color",new Float32BufferAttribute(cores,3));geo.computeVertexNormals();
 const o=m.malha(geo,"#fff5c4",[x,y,z]);o.rotation.set(0,ry,rz);o.scale.set(w,h,d);
}
export function veio(m:BancadaMob,p:P,k=1){
 for(let i=0;i<5;i++){
   const [x,y,z]=p;resina(m,[x+(i-2)*.057*k,y+.048*(i%2)*k,z+.047*Math.sin(i)*k],[.07*k,(.14+.058*(i%3))*k,.072*k],(i-2)*.36,i);
 }
}
