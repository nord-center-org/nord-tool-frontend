import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {corda,ferro,osso,pedra,pele,verde,type P} from "./mobsCobreFormas.ts";

function dorso(m:BancadaMob){
 const forma=new T.SphereGeometry(1,32,24),a=forma.getAttribute("position"),rgb:number[]=[];
 const frio=new T.Color("#444541"),terra=new T.Color("#92745d"),pátina=new T.Color("#4c7062");
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=1+.028*Math.cos(27*x+14*z-11*y)+.023*Math.sin(31*z+22*y);
   a.setXYZ(i,.472*x*r*(1-z*.27),.343*y*r*(1-z*.21)+.064*Math.cos(z*1.38),.679*z*r);
   const cor=frio.clone().lerp(terra,.31+.32*Math.abs(y)+.11*Math.sin(z*18+x*32));
   cor.lerp(pátina,Math.max(0,y)*.23);rgb.push(cor.r,cor.g,cor.b);
 }
 forma.setAttribute("color",new T.Float32BufferAttribute(rgb,3));forma.computeVertexNormals();
 m.malha(forma,"#fff6e8",[0,.394,-.184]);
}
function espinhoCobre(m:BancadaMob,de:P,meio:P,fim:P,espessura:number,i:number){
 const p=new T.Vector3(...de),q=new T.Vector3(...meio),r=new T.Vector3(...fim);
 const curva=new T.QuadraticBezierCurve3(p,q,r),n=7,nf=5,frames=curva.computeFrenetFrames(n,false);
 const xyz:number[]=[],rgb:number[]=[],idx:number[]=[];
 const cores=["#584942","#844b35","#c89060","#6b9881","#e9b686"].map(c=>new T.Color(c));
 for(let j=0;j<=n;j++){
   const t=j/n,c=curva.getPoint(t),raio=espessura*(1-t)**.69+.002;
   for(let f=0;f<nf;f++){
     const a=f/nf*Math.PI*2;
     const v=c.clone().addScaledVector(frames.normals[j],Math.cos(a)*raio)
      .addScaledVector(frames.binormals[j],Math.sin(a)*raio*.57);
     xyz.push(v.x,v.y,v.z);
     const cor=cores[0].clone().lerp(cores[(i%3)+1],Math.min(1,t*4));
     if(f%2===0)cor.lerp(cores[4],.20+.34*t*t);
     if((i+j)%7===1)cor.lerp(cores[3],.37);
     rgb.push(cor.r,cor.g,cor.b);
     if(j){const a0=(j-1)*nf+f,b0=(j-1)*nf+(f+1)%nf;idx.push(a0,b0,a0+nf,b0,b0+nf,a0+nf);}
   }
 }
 for(let j=1;j<nf-1;j++)idx.push(0,j+1,j,n*nf,n*nf+j,n*nf+j+1);
 const geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
 geom.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geom.setIndex(idx);geom.computeVertexNormals();
 const obj=m.malha(geom,"#ffefd8");obj.material.roughness=.59;obj.material.metalness=.17;
}
export function espinho(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="cobre:espinho:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.394,-.184]),m=bancadaMob(c);dorso(m);const cab=junta(c,"cabeca",[0,.47,.259]),h=bancadaMob(cab);h.galho(pele,[[0,.47,.259,.241],[0,.352,.469,.199],[0,.274,.670,.130],[0,.247,.765,.074]],12);h.ovo("#3b3837",[0,.247,.786],[.066,.053,.057],.28);bancadaMob(junta(c,"cauda",[0,.313,-.662])).galho(pele,[[0,.313,-.662,.110],[-.115,.207,-.824,.089],[-.209,.126,-1.015,.059],[-.247,.105,-1.144,.016]],8);
 for(let j=0;j<6;j++)for(let i=-4;i<=4;i++){const a=i*.267+.061*Math.sin(j*1.14),z=.291-.190*j,nz=(z+.184)/.679,q=Math.sqrt(Math.max(0,1-nz*nz)),x=.472*(1-nz*.27)*q*Math.sin(a)*.94,y=.394+.064*Math.cos(nz*1.38)+.343*(1-nz*.21)*q*Math.cos(a)*.94-.026,l=.164+.267*Math.sin((j+.51)/6*Math.PI)+.155*Math.cos(a),lado=Math.sin(a),p:P=[x,y-.048,z];espinhoCobre(bancadaMob(junta(c,"lamela:"+j+":"+i,p)),p,[x+lado*l*.27,y+l*.412,z-.15],[x+lado*l*.69,y+l*.69,z-.31-l*.36],.039-.003*(j%3),j*17+i+7);}
 for(const s of [-1,1]){
   h.ovo("#665048",[s*.152,.393,.538],[.064,.064,.041]);h.ovo("#292524",[s*.169,.397,.565],[.030,.033,.027]);h.ovo(osso,[s*.178,.409,.583],[.010,.010,.008]);h.folha(pedra,[s*.176,.493,.359],[s*.252,.603,.315],[s*.283,.527,.228],.070,pele);
   for(const z of [-.469,.263]){const n=s+":"+z,b=junta(c,"perna:"+n,[s*.204,.382,z]);bancadaMob(b).galho(pedra,[[s*.204,.382,z,.109],[s*.318,.267,z+.009,.126]],8);const j=junta(b,"joelho:"+n,[s*.318,.267,z+.009]);bancadaMob(j).galho(pedra,[[s*.318,.267,z+.009,.126],[s*.389,.164,z+.022,.105],[s*.407,.089,z+.177,.062]],8);
     const pe=bancadaMob(junta(j,"pe:"+n,[s*.407,.089,z+.177]));pe.ovo(ferro,[s*.411,.067,z+.192],[.112,.067,.155]);for(let i=0;i<3;i++)pe.galho(osso,[[s*(.356+i*.054),.073,z+.265,.023],[s*(.356+i*.056),.028,z+.352,.007]],5);}
   for(let j=0;j<4;j++)h.galho(j%2?verde:corda,[[s*.100,.267+j*.018,.745,.004],[s*.257,.244+j*.024,.817,.002],[s*.309,.224+j*.027,.821,.001]],5);
 }
}
