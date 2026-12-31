import * as T from "three";
import { bancadaMob,type BancadaMob } from "./malhasBestiario.ts";

export function lanternaDePrismas(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:lanterna:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,1.16,0]),ms=bancadaMob(artic(c,"casco",[0,1.14,-.115])),mn=bancadaMob(artic(c,"lente",[0,1.16,.30]));

  const ouro="#c59a59", ferro="#473552", vidro="#9ab5e2";
  const centro = new T.Vector3(0,1.16,0);
  function prisma(b:BancadaMob,p:T.Vector3, fim:T.Vector3, r:number, cor:string, brilho=false) {
    const d=fim.clone().sub(p); const mid=p.clone().add(fim).multiplyScalar(.5);
    const g=b.malha(new T.CylinderGeometry(r,r*.89,d.length(),8),cor,[mid.x,mid.y,mid.z],brilho);
    g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
    return g;
  }
  ms.ovo(ferro,[0,1.14,-.115],[.38,.37,.32]);
  mn.gema("#c3ddf7",[0,1.16,.30],[.17,.17,.16]);
  for(const [i,[r,rx,ry,rz]] of [[.47,0,0,0],[.65,.62,-.63,.25],[.76,1,1.04,-.48]].entries()){
    const ma=bancadaMob(artic(c,"aro:"+i,[0,1.16,0]));const volta=ma.malha(new T.TorusGeometry(r,i===0?.042:.032,10,44),i===1?"#b4aec8":ouro,[0,1.16,0]);
    volta.rotation.set(rx,ry,rz); volta.material.metalness=.52; volta.material.roughness=.35;
    volta.updateMatrix();
    for(let j=0;j<(i===0?8:3);j++){
      const a=(j+(i===1?.5:0))/(i===0?8:3)*Math.PI*2;
      const pos=new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,0).applyMatrix4(volta.matrix);
      const fora=centro.clone().lerp(pos,1.13);
      prisma(ma,pos,fora,.062,ferro);
      if(i>0){
        ma.gema(vidro,[fora.x,fora.y,fora.z],[.058,.075,.055]);
      } else {
        ma.ovo(ouro,[pos.x,pos.y,.048],[.052,.052,.035]);
      }
    }
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const p: [number,number,number]=[Math.cos(a)*.145,1.16+Math.sin(a)*.145,.42];
    mn.ovo(i%2?"#8e65ae":"#629ecb",p,[.035,.043,.043],0,true);
  }
  prisma(ms,new T.Vector3(0,1.14,-.453),new T.Vector3(0,1.14,-.637),.148,ouro);
  ms.gema("#8d7ea9",[0,1.14,-.63],[.10,.10,.06]);
}
