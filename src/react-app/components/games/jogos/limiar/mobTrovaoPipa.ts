import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const bronze="#9d8168", zinco="#a1b2be",fundo="#334652";
function vela(m:BancadaMob,s:number){
  const g=new T.BufferGeometry(),p:number[]=[],i:number[]=[],rgb:number[]=[];
  const azul=new T.Color("#627a99"),noite=new T.Color("#354f69"),n=23;
  for(let u=0;u<=n;u++)for(let j=0;j<=12;j++){
    const t=u/n,v=j/12, y=1.59-t*.936,x=s*v*(.028+.494*Math.sin(Math.PI*t**.77)**.94),z=-.117+.127*Math.sin(t*Math.PI)*(1-v*v)+s*.060*v;
    p.push(x,y,z);
    const cor=azul.clone().lerp(noite,.28+.49*v**4+.11*Math.sin(t*23+v*31)**2);rgb.push(cor.r,cor.g,cor.b);
    if(u&&j){const a=u*13+j;i.push(a-14,a-13,a,a-14,a,a-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(i);g.computeVertexNormals();m.malha(g,"#dae5f2");
  const pinos:[number,number,number,number][]=[];
  for(let j=0;j<=10;j++){const t=j/10;pinos.push([s*(.028+.494*Math.sin(Math.PI*t**.77)**.94),1.59-t*.936,-.117+s*.060,.010]);}
  m.galho(bronze,pinos,6);
  m.galho(zinco,[[0,1.589,-.108,.012],[s*.201,1.450,-.049+s*.03,.011],[s*.364,1.271,.004+s*.045,.010],[s*.497,1.189,-.070+s*.05,.008]],6);
  m.galho(fundo,[[s*.482,1.248,-.096+s*.06,.016],[s*.248,1.136,.035+s*.03,.016],[0,1.027,.103,.017]],7);
}
export function pipaDaTempestade(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:pipa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,1.091,.132]),m=bancadaMob(c),mt=bancadaMob(junta(c,"cauda",[0,.670,-.108]));

  for(const s of [-1,1])vela(bancadaMob(junta(c,"vela:"+s,[0,1.091,.132])),s);
  m.galho(zinco,[[0,1.596,-.111,.017],[0,1.288,.057,.019],[.006,1.014,.089,.019],[.009,.661,-.109,.016]],7);
  const a=m.malha(new T.IcosahedronGeometry(.148,1),fundo,[0,1.091,.132]);a.scale.set(1,.93,.52);
  for(const s of [-1,1]){
    m.olho(s*.065,1.113,.201,.029,"#d4e8ee");
    m.galho(bronze,[[s*.104,1.024,.178,.015],[s*.082,.982,.192,.012],[s*.032,.959,.186,.007]],6);
    m.galho(zinco,[[s*.084,1.141,.184,.012],[s*.103,1.197,.158,.012],[s*.173,1.255,.121,.007]],5);
  }
  mt.galho(bronze,[[0,.670,-.108,.026],[-.031,.564,-.046,.024],[.015,.485,.079,.018],[.127,.390,.071,.012],[.171,.342,-.060,.006]],7);
  for(let i=0;i<3;i++){
    const x=-.016+i*.071,y=.572-i*.093,z=-.021+i*.023;
    mt.folha(i%2?"#acb3bb":"#6787a0",[x,y,z],[x-.092,y+.048,z-.034],[x-.176,y+.050,z-.074],.043,zinco);
    mt.folha("#829db0",[x,y,z],[x+.072,y+.036,z+.012],[x+.164,y+.028,z-.036],.038,zinco);
  }
}
