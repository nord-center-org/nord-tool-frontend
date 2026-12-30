import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const porcelana="#b4c4c7", azul="#406c87", roxo="#686985", creme="#edd2b9";
export function moreiaDePorcelana(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:moreia:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,0,0]),m=bancadaMob(c),h=artic(c,"cabeca",[.098,.680,.427]),mh=bancadaMob(h),mj=bancadaMob(artic(h,"mandibula",[.10,.627,.445]));

  const pts=[[-.369,.047,-.49],[-.461,.126,-.201],[-.257,.156,.113],[.232,.160,.027],[.410,.181,-.255],[.210,.244,-.426],[-.024,.326,-.300],[-.107,.480,-.082],[-.021,.650,.179],[.098,.680,.427]];
  const curva=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const n=60, frames=curva.computeFrenetFrames(n,false);
  const pos:number[]=[],rgb:number[]=[],ix:number[]=[];
  const c0=new T.Color("#95b0bb"),c1=new T.Color("#315878"),c2=new T.Color("#bf8290");
  for(let i=0;i<=n;i++){
    const t=i/n,centro=curva.getPointAt(t),r=.018+.134*Math.sin(Math.PI*t*.62)**.78;
    for(let j=0;j<=16;j++){
      const a=j/16*Math.PI*2,k=centro.clone().addScaledVector(frames.normals[i],r*Math.cos(a)).addScaledVector(frames.binormals[i],r*.88*Math.sin(a));
      const mancha=Math.max(0,Math.sin(k.x*33+k.y*21-k.z*14)*Math.cos(k.y*43-k.z*29));
      const c=c0.clone().lerp(c1,.29+.68*mancha**.56).lerp(c2,.14*Math.sin(k.x*17+k.y*11)**2);
      pos.push(k.x,k.y,k.z);rgb.push(c.r,c.g,c.b);
      if(i&&j){const o=i*17+j;ix.push(o-18,o-17,o,o-18,o,o-1);}
    }
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#fff0df").name="recife:moreia:malha";
  mh.ovo(porcelana,[.119,.682,.447],[.139,.109,.165],.31);
  mh.ovo("#363e56",[.151,.627,.532],[.113,.057,.131],-.16);
  mj.ovo(azul,[.147,.579,.510],[.105,.038,.137],-.10);
  mh.ovo(porcelana,[.152,.665,.563],[.096,.043,.093],.20);
  mh.galho(azul,[[.005,.716,.346,.022],[.057,.785,.437,.025],[.126,.773,.515,.018],[.155,.735,.588,.005]],8);
  for(const s of [-1,1]){
    mh.olho(.130+s*.083,.719,.513,.030,"#f0b994");
    for(let i=0;i<4;i++)mh.galho(creme,[[.155+s*(.052+.008*i),.638,.548+.024*i,.009],[.155+s*(.040+.008*i),.605,.551+.023*i,.002]],5);
    for(let i=0;i<3;i++)mh.galho(roxo,[[.118+s*.113,.688-i*.023,.444-i*.022,.010],[.103+s*.115,.647-i*.024,.421-i*.025,.006]],6);
  }
  for(let i=0;i<11;i++){
    const t=.18+i*.067,v=curva.getPointAt(t),w=curva.getPointAt(t+.037);
    bancadaMob(artic(c,"crista:"+i,[v.x,v.y+.052,v.z])).folha(i%2?"#a895af":azul,[v.x,v.y+.052,v.z],[v.x+.012,v.y+.213+.019*Math.sin(i),v.z-.027],[w.x,w.y+.124,w.z],.046,porcelana);
  }
}
