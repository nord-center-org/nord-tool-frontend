import {BoxGeometry,BufferGeometry,Float32BufferAttribute,TorusGeometry,Vector3} from "three";
import type {BancadaMob} from "./malhasBestiario.ts";
export type P=[number,number,number];
export const carvao="#363034",poeira="#b09784",telha="#916956",basalto="#58515b",brasa="#f7a05b",linho="#b9a292";
export function anel(m:BancadaMob,p:P,r:number,t:number,c=telha,rx=0,ry=0){
  const o=m.malha(new TorusGeometry(r,t,8,24),c,p);o.rotation.set(rx,ry,0);return o;
}
export function bloco(m:BancadaMob,p:P,s:P,c=basalto,rz=0,ry=0){
  const o=m.malha(new BoxGeometry(...s),c,p);o.rotation.set(0,ry,rz);return o;
}
export function fita(m:BancadaMob,c:string,a:P,b:P,d:P,w:number,rasgo:number){
  const q=new Vector3(...a),k=new Vector3(...b),l=new Vector3(...d);
  const lado=l.clone().sub(q).normalize().cross(new Vector3(.18,.22,1)).normalize(),pos:number[]=[],ix:number[]=[];
  const linhas=12,colunas=6;
  for(let i=0;i<=linhas;i++){
    const t=i/linhas,centro=q.clone().multiplyScalar((1-t)**2).addScaledVector(k,2*t*(1-t)).addScaledVector(l,t*t);
    for(let j=0;j<=colunas;j++){
      const u=2*j/colunas-1;
      const r=centro.clone().addScaledVector(lado,u*w*(.36+.64*Math.sin(.89*Math.PI*t)));
      r.z+=.095*Math.sin(t*8+j*.73)*Math.sin(Math.PI*t);
      if(i>8)r.y+=((i-8)/4)**2*Math.cos(j*2.45+rasgo)*w*.74;
      pos.push(r.x,r.y,r.z);
      if(i&&j&&!(i>=10&&(j+rasgo)%4===1)){
        const o=i*(colunas+1)+j;ix.push(o-colunas-2,o-colunas-1,o,o-colunas-2,o,o-1);
      }
    }
  }
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
  return m.malha(g,c);
}
export function fiada(m:BancadaMob,y:number,r:number,z:number,n:number,cor=poeira,offset=0){
 for(let j=0;j<n;j++){
   const a=(j+offset)/n*Math.PI*2;const c=j%4?cor:telha;
   bloco(m,[r*Math.sin(a),y,z+r*Math.cos(a)],[r*5.8/n,.159,r*.23],c,.06*Math.sin(j*4+y),a);
 }
}
