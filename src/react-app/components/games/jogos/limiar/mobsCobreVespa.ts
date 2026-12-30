import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {cobre,ferro,osso,placaCobre,type P} from "./mobsCobreFormas.ts";

function elipse(m:BancadaMob,p:P,dim:P,rx:number,tinta:string){
 const geom=new T.SphereGeometry(1,24,18),a=geom.getAttribute("position"),rgb:number[]=[];
 const s0=new T.Color(tinta),s1=new T.Color("#8f6147"),n=new T.Color("#354b43");
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.sin(z*26+y*8)*.06;
   a.setXYZ(i,dim[0]*x*(1+.23*z+t),dim[1]*y*(1+.15*z+t),dim[2]*z);
   const cor=s0.clone().lerp(s1,Math.max(0,Math.cos(z*13+x*4))*.26+(y+.9)*.12);
   cor.lerp(n,.13*(.5+.5*Math.sin(x*43+y*19-z*6)));
   rgb.push(cor.r,cor.g,cor.b);
 }
 geom.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geom.computeVertexNormals();
 const o=m.malha(geom,"#fef5e2",p);o.material.metalness=.12;o.material.roughness=.53;o.rotation.x=rx;return o;
}
function asa(m:BancadaMob,s:number,aux:boolean){
 const raiz:P=[s*.119,aux?1.104:1.218,aux?-.068:.052],comprimento=aux?.61:1.01;
 const a=new T.Vector3(...raiz),p=new T.Vector3(s*comprimento,aux?1.330:1.492,aux?-.655:-.523);
 const b=new T.Vector3(s*(aux?.427:.625),aux?1.200:1.47,aux?-.172:.101);
 const lado=new T.Vector3(s*.52,-.20,.83).normalize();
 const c=[...a.toArray(),...b.toArray(),...p.toArray()];
 const curvas:T.Vector3[][]=[],xyz:number[]=[],idx:number[]=[];
 const n=14,k=8;
 for(let i=0;i<=n;i++){
   const t=i/n,centro=a.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(p,t*t);
   const w=(.018+Math.sin(Math.PI*t**.82)**.89*(aux?.168:.191));
   const linha:T.Vector3[]=[];
   for(let j=0;j<=k;j++){
     const u=j/k*2-1;
     const pt=centro.clone().addScaledVector(lado,u*w*(u<0?1.38:.74));
     pt.y+=w*.22*(1-u*u);
     linha.push(pt);xyz.push(pt.x,pt.y,pt.z);
     if(i&&j){const o=i*(k+1)+j,z=o-k-1;idx.push(z-1,z,o,z-1,o,o-1);}
   }
   curvas.push(linha);
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();
 const mat=new T.MeshPhysicalMaterial({color:aux?"#93b6a4":"#dcbe9c",side:T.DoubleSide,transparent:true,opacity:aux?.67:.80,roughness:.31,clearcoat:.5,depthWrite:false});
 const o=m.malha(g,"#f2e4ce");o.material=mat;o.renderOrder=2;
 for(const j of [0,4,8]){
   const contorno:[number,number,number,number][]=[];
   for(let i=0;i<=n;i+=2)contorno.push([...curvas[i][j].toArray(),j===4?.009:.005]);
   m.galho(j===4?"#b58e73":"#80766b",contorno,5);
 }
 for(const i of [4,7,10])for(const j of [1,7]){
   const de=curvas[i][4].clone(),meio=curvas[i+1][j>4?6:2].clone(),fim=curvas[i+2][j].clone();
   m.galho("#a29779",[[...de.toArray(),.006],[...meio.toArray(),.005],[...fim.toArray(),.003]],5);
 }
 m.ovo(cobre,[c[0],c[1],c[2]],[.052,.039,.037]);
}
export function vespa(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="cobre:vespa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.108,.106]),m=bancadaMob(c);elipse(m,[0,1.108,.106],[.191,.238,.311],-.10,"#354e45");
 const abd=junta(c,"abdome",[0,1.109,-.111]),b=bancadaMob(abd);b.galho(ferro,[[0,1.109,-.111,.077],[0,1.036,-.352,.064],[0,.975,-.491,.048]],9);elipse(b,[0,.861,-.558],[.201,.252,.401],-.30,"#a26543");
 for(let j=0;j<5;j++){const t=j/4,z=-.409-j*.110,y=.883-j*.031,r=.169+.046*Math.sin(t*Math.PI)-.075*t;const g=b.galho(j%2?ferro:"#668773",[[-r,y,z,.026],[-r*.61,y+.133,z-.014,.026],[0,y+.178,z-.035,.029],[r*.61,y+.133,z-.014,.026],[r,y,z,.026]],7);g.material.roughness=.59;}
 const f=junta(abd,"ferrao",[0,.720,-.757]),fer=bancadaMob(f);fer.galho(ferro,[[0,.720,-.757,.097],[.016,.650,-.950,.074],[.033,.704,-1.096,.046],[.024,.757,-1.172,.009]],8);
 const cab=junta(c,"cabeca",[0,1.177,.342]),h=bancadaMob(cab);elipse(h,[0,1.177,.342],[.150,.163,.139],.19,"#576458");
 for(const s of [-1,1]){placaCobre(bancadaMob(junta(f,"bainha:"+s,[s*.101,.694,-.922])),[s*.101,.694,-.922],[.048,.216,.045],1.05,-s*.22,5);elipse(h,[s*.100,1.191,.360],[.078,.103,.074],.18,"#252f30");h.ovo("#a1a488",[s*.153,1.204,.392],[.023,.05,.027],.21);h.ovo("#e0cdb1",[s*.165,1.222,.408],[.010,.016,.009]);bancadaMob(junta(cab,"antena:"+s,[s*.05,1.235,.438])).galho(ferro,[[s*.05,1.235,.438,.025],[s*.141,1.452,.513,.022],[s*.231,1.528,.619,.012],[s*.302,1.479,.681,.004]],7);h.galho(osso,[[s*.044,1.095,.436,.035],[s*.107,1.019,.474,.030],[s*.077,1.006,.504,.008]],6);
   for(let i=0;i<3;i++){const z=.239-i*.219,a=bancadaMob(junta(c,"perna:"+s+":"+i,[s*.135,1.032,z]));a.galho("#594a45",[[s*.135,1.032,z,.040],[s*.321,.882,z-.035,.032],[s*(.397+i*.025),.723,z-.013,.026],[s*.359,.649-i*.026,z+.118,.013]],7);a.galho("#b59272",[[s*.359,.648-i*.026,z+.116,.015],[s*.402,.619-i*.026,z+.184,.008],[s*.382,.600-i*.026,z+.209,.004]],5);}
   asa(bancadaMob(junta(c,"asa:"+s,[s*.119,1.218,.052])),s,false);asa(bancadaMob(junta(c,"aux:"+s,[s*.119,1.104,-.068])),s,true);
 }
}
