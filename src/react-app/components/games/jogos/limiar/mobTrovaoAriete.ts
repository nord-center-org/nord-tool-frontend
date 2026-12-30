import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob} from "./malhasBestiario.ts";
const pedra="#5e6875", ardósia="#303a49", cobre="#b78753", chifre="#53423a";

export function arieteDaMuralha(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:ariete:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.50,-.081]),m=bancadaMob(c),h=junta(c,"cabeca",[0,.559,.227]),mh=bancadaMob(h);

  m.ovo(ardósia,[0,.50,-.081],[.253,.235,.475]);
  mh.ovo(pedra,[0,.559,.227],[.214,.236,.223],-.31);
  mh.rocha(pedra,[0,.528,.409],[.184,.196,.192],.08);
  mh.ovo(ardósia,[0,.400,.523],[.146,.085,.102],.11);
  mh.ovo("#83796b",[0,.448,.580],[.104,.049,.045]);
  for(let i=0;i<6;i++){
    const z=-.365+i*.103,y=.722+.061*Math.sin(i*Math.PI/6);
    const mp=bancadaMob(junta(c,"placa:"+i,[0,y,z]));const placa=mp.malha(new RoundedBoxGeometry(.395-i*.010,.106,.127,2,.022),i%2?pedra:"#737b85",[0,y,z]);
    placa.rotation.x=-.16+i*.057;
    for(const s of [-1,1])mp.ovo(cobre,[s*(.167-i*.005),y+.054,z+.023],[.015,.012,.016]);
  }
  for(const s of [-1,1]){
    const pontos=Array.from({length:13},(_,i)=>{
      const t=i/12,a=.39+t*5.49,r=.211-.131*t;
      return new T.Vector3(s*(.14+.202*Math.sin(t*2.4)+.095*t),.715+r*Math.sin(a),.302+r*Math.cos(a));
    });
    const curva=new T.CatmullRomCurve3(pontos);
    const f=curva.computeFrenetFrames(48,false),pos:number[]=[],rgb:number[]=[],ix:number[]=[];
    const cor0=new T.Color(chifre),cor1=new T.Color("#c2a381");
    for(let i=0;i<=48;i++)for(let j=0;j<=10;j++){
      const t=i/48,a=j*Math.PI/5,v=curva.getPointAt(t);
      const r=(.083*(1-t)**.84+.004)*(1+.16*Math.cos(i*Math.PI/3));
      v.addScaledVector(f.normals[i],r*Math.cos(a)).addScaledVector(f.binormals[i],r*Math.sin(a));
      const cor=cor0.clone().lerp(cor1,.22+.25*t+.22*Math.cos(i*Math.PI/3));
      pos.push(v.x,v.y,v.z);rgb.push(cor.r,cor.g,cor.b);
      if(i&&j){const k=i*11+j;ix.push(k-12,k-11,k,k-12,k,k-1);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geo.setIndex(ix);geo.computeVertexNormals();mh.malha(geo,"#fff2df");
    mh.olho(s*.109,.562,.548,.034,"#a4d5ff");
    mh.galho(pedra,[[s*.050,.603,.565,.023],[s*.106,.626,.548,.027],[s*.163,.598,.521,.026]],8);
    for(const z of [-.333,.219]){
      const u=junta(c,"coxa:"+s+":"+z,[s*.151,.536,z]),mu=bancadaMob(u),ml=bancadaMob(junta(u,"perna:"+s+":"+z,[s*.218,.330,z-.037]));mu.galho(ardósia,[[s*.151,.536,z,.115],[s*.218,.330,z-.037,.085]],9);ml.galho(ardósia,[[s*.218,.330,z-.037,.085],[s*.231,.162,z+.027,.057],[s*.232,.091,z+.079,.045]],9);
      mu.rocha(pedra,[s*.219,.298,z+.010],[.098,.109,.092],z);
      for(const u of [-1,1])ml.malha(new RoundedBoxGeometry(.077,.109,.148,2,.022),"#3c454d",[s*.23+u*.036,.058,z+.102]);
      ml.galho(cobre,[[s*.231-.054,.149,z+.047,.010],[s*.231,.156,z+.097,.012],[s*.231+.054,.145,z+.047,.009]],6);
    }
    m.galho(ardósia,[[s*.010,.606,-.443,.037],[s*.036,.522,-.565,.026],[s*.077,.412,-.575,.014]],6);
  }
}
