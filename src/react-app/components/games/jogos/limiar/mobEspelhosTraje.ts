import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const roxo="#594864", prata="#a3aebd", ouro="#bca077", forro="#363040";
export function dobraDeBaile(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:dobra:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[.022,.642,-.006]),m=bancadaMob(c),h=artic(c,"mascara",[.028,.641,.064]),mh=bancadaMob(h);

  // Veludo vazio: as dobras torcidas convergem para uma máscara suspensa pelo colar.
  const p:number[]=[],rgb:number[]=[],ix:number[]=[];
  const c0=new T.Color("#2d233b"),c1=new T.Color("#83647f");
  const amostra=(t:number,u:number)=>{
    const a=-2.39+4.78*u+.60*(1-t);
    const ond=Math.sin(a*11+1.4*t),r=(.301*(1-t)**1.44+.088)*(1+.147*ond);
    return new T.Vector3(r*Math.sin(a)+.055*Math.sin(t*3.1),.021+.675*t+.028*(1-t)*Math.cos(a*2.8),-r*Math.cos(a)-.049*t);
  };
  for(let i=0;i<=28;i++)for(let j=0;j<=44;j++){
    const t=i/28,u=j/44,v=amostra(t,u),a=-2.39+4.78*u+.60*(1-t);
    const c=c0.clone().lerp(c1,.40+.35*Math.sin(a*11+1.4*t)+.10*Math.cos(a*30-t*9));p.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
    if(i&&j){const k=i*45+j;ix.push(k-46,k-45,k,k-46,k,k-1);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#efe1dd").name="espelhos:dobra:tecido";
  for(const u of [0,1])m.galho(ouro,Array.from({length:13},(_,i)=>{const q=amostra(i/12,u);return [q.x,q.y,q.z,.009];}),6).name="espelhos:dobra:borda:"+u;
  m.ovo(forro,[.022,.642,-.006],[.161,.105,.102],-.25);
  const mascara=mh.ovo(prata,[.028,.641,.064],[.118,.082,.040],.14);
  mascara.material.metalness=.38;mascara.material.roughness=.32;
  for(const s of [-1,1]){
    mh.olho(.029+s*.044,.647,.105,.016,"#d8b68a");
    mh.galho(ouro,[[.025+s*.020,.669,.108,.006],[.027+s*.055,.682,.103,.008],[.030+s*.103,.662,.087,.007]],6);
    bancadaMob(artic(c,"gola:"+s,[.022+s*.083,.660,-.027])).folha(roxo,[.022+s*.083,.660,-.027],[.020+s*.222,.789,-.107],[.019+s*.247,.678,-.173],.060,ouro);
    const ma=bancadaMob(artic(c,"manga:"+s,[s*.079,.584,-.036]));ma.galho(roxo,[[s*.079,.584,-.036,.059],[s*.191,.459,.035,.049],[s*.269,.533,.122,.027]],10);
    const ponta=ma.malha(new T.CylinderGeometry(.071,.039,.078,14),ouro,[s*.266,.535,.129]);ponta.rotation.z=-s*.58;ponta.rotation.x=.62;
    ma.ovo(prata,[s*.272,.564,.166],[.046,.028,.048],.56);
  }
}
