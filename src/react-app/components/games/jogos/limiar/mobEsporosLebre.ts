import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const pelo="#605365",base="#8a717e",vinco="#3d3445",esporo="#e7a4bb";
function orelha(m:BancadaMob,s:number,angulo:number){
  const p:number[]=[],idx:number[]=[],rgb:number[]=[],g=new T.BufferGeometry();
  const pêlo=new T.Color("#625267"),dentro=new T.Color("#a9758c");
  for(let i=0;i<=23;i++)for(let j=0;j<18;j++){
    const u=i/23,a=j/18*2*Math.PI,r=Math.sin(Math.PI*u**.71)**.74,w=.064*r+.012*(1-u)+.004;
    const x=s*(.092+angulo*u+.047*u*u),y=.556+u*(s>0?.58:.50),z=.293-u*.182;
    p.push(x+Math.cos(a)*w,y+Math.cos(a)*.01*u,z+Math.sin(a)*(.028*r+.004));
    const c=pêlo.clone().lerp(dentro,Math.max(0,Math.sin(a))**1.9*r).multiplyScalar(.93+.08*Math.sin(i*2.42+j*3.31)**2);
    rgb.push(c.r,c.g,c.b);
    if(i){const n=i*18+j,k=i*18+(j+1)%18;idx.push(n,k,n-18,k,k-18,n-18);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();m.malha(g,"#fff0e7");
}
function cogumelo(m:BancadaMob,x:number,y:number,z:number,w:number,k:number){
  m.galho(base,[[x,y-.063,z,.017],[x+w*.14,y,z,.014],[x+w*.26,y+.049,z-.012,.012]],6);
  const g=new T.LatheGeometry([new T.Vector2(0,-.019),new T.Vector2(w*.45,-.019),new T.Vector2(w,.001),new T.Vector2(w*.89,w*.26),new T.Vector2(w*.53,w*.63),new T.Vector2(.003,w*.74)],18);
  const o=m.malha(g,k%2?"#be8099":"#9d628f",[x+w*.26,y+.043,z-.012]);o.rotation.set(.17-k*.065,0,x*.80);
  for(let i=0;i<3;i++){const a=i*2.31+k;
    m.ovo(esporo,[o.position.x+Math.cos(a)*w*.40,o.position.y+w*.61,o.position.z+Math.sin(a)*w*.30],[w*.114,w*.029,w*.112]);
  }
}
export function lebreCoroaRoxa(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:lebre:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.281,-.121]),m=bancadaMob(c),cab=junta(c,"cabeca",[0,.447,.259]),mh=bancadaMob(cab);
  m.ovo(pelo,[0,.281,-.121],[.194,.242,.342],-.31);
  m.ovo("#877587",[0,.273,.065],[.155,.159,.198],-.22);
  mh.ovo(pelo,[0,.447,.259],[.149,.164,.144],-.20);
  mh.ovo("#b095a0",[0,.378,.345],[.120,.082,.112],-.17);
  mh.ovo(vinco,[0,.395,.440],[.047,.026,.021]);
  bancadaMob(junta(c,"cauda",[0,.192,-.403])).ovo("#baa0a1",[0,.192,-.403],[.084,.078,.077]);
  for(const s of [-1,1]){
    orelha(bancadaMob(junta(cab,"orelha:"+s,[s*.092,.556,.293])),s,.116);mh.olho(s*.112,.476,.346,.030,"#e1b8a7");
    mh.galho("#654b64",[[s*.085,.427,.369,.016],[s*.125,.438,.352,.013],[s*.138,.443,.306,.009]],7);
    const t=junta(c,"coxa:"+s,[s*.132,.20,-.232]),k=junta(t,"joelho:"+s,[s*.154,.080,-.248]),mt=bancadaMob(t),mk=bancadaMob(k),a=junta(c,"braco:"+s,[s*.090,.329,.160]),ma=bancadaMob(a);mt.ovo("#6d5b71",[s*.131,.222,-.205],[.124,.175,.158],.30);
    mt.galho(pelo,[[s*.132,.20,-.232,.054],[s*.154,.080,-.248,.047]],8);mk.galho(pelo,[[s*.154,.080,-.248,.047],[s*.145,.034,-.146,.034],[s*.155,.026,-.068,.023]],8);
    ma.galho(pelo,[[s*.090,.329,.160,.052],[s*.126,.149,.201,.038],[s*.115,.044,.216,.027],[s*.120,.025,.302,.020]],8);
    for(const j of [-1,0,1]){
      ma.galho("#a48c96",[[s*.117+j*.016,.025,.281,.013],[s*.117+j*.018,.011,.336-Math.abs(j)*.009,.006]],5);
      mk.galho("#a48c96",[[s*.15+j*.019,.031,-.092,.015],[s*.150+j*.020,.012,-.03-Math.abs(j)*.009,.006]],5);
    }
    for(let k=0;k<3;k++)mh.galho("#c3aaa9",[[s*.062,.350+k*.014,.410,.0026],[s*.139,.343+k*.02,.432,.0018],[s*(.208+k*.015),.360+k*.018,.438-k*.031,.0009]],3);
  }
  for(const [i,[x,y,z,w]] of [[-.112,.484,-.136,.055],[.039,.506,-.185,.079],[.107,.449,-.264,.053],[-.051,.450,-.31,.047],[.025,.480,-.047,.053]].entries())cogumelo(bancadaMob(junta(c,"cogumelo:"+i,[x,y-.063,z])),x,y,z,w,i);
}
