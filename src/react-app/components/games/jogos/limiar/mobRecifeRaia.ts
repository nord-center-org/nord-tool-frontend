import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const mar="#3d777d", pele="#86a6a1", nacre="#e4c6af", sombra="#4a5067";
export function raiaDePerolas(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:raia:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.620,.017]),m=bancadaMob(c),mt=bancadaMob(artic(c,"cauda",[0,.628,-.236]));

  for(const s of [-1,1]){
    const pos:number[]=[],rgb:number[]=[],ix:number[]=[];
    const c0=new T.Color("#47727d"),c1=new T.Color("#ace3c7"),c2=new T.Color("#de9ca4");
    for(let i=0;i<=28;i++)for(let j=0;j<=22;j++){
      const u=i/28,v=j/22,chord=Math.max(.002,1-u**1.28);
      const x=s*.74*u,z=.035+.31*chord-.662*v*chord-.27*u;
      const y=.618+.170*Math.sin(u*2.4)+.045*Math.sin(v*5.3+u*3.4)*chord-.09*u*u;
      const c=c0.clone().lerp(c1,.19+.21*Math.sin(v*29+u*12)**2+.37*(1-u)*Math.sin(v*Math.PI)).lerp(c2,.51*u**5+.22*(v>.90?1:0));
      pos.push(x,y,z);rgb.push(c.r,c.g,c.b);
      if(i&&j){const k=i*23+j;ix.push(k-24,k-23,k,k-24,k,k-1);}
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();const mn=bancadaMob(artic(c,"nadadeira:"+s,[0,.618,.035]));mn.malha(g,"#fff2e1");
    mn.galho(nacre,Array.from({length:13},(_,i)=>{const u=i/12,c=Math.max(.002,1-u**1.28);return [s*.74*u,.618+.170*Math.sin(u*2.4)+.045*Math.sin(u*3.4)*c-.09*u*u,.035+.31*c-.27*u,.019-.015*u];}),8);
    m.galho(pele,[[s*.109,.625,.226,.041],[s*.146,.622,.364,.026],[s*.093,.582,.459,.011]],8);
    m.olho(s*.084,.689,.293,.027,"#f0c2a0");
    for(let i=0;i<4;i++){
      const x=s*(.172+.088*i),z=.170-i*.054,y=.698+.025*i;
      mn.galho(sombra,[[x*.76,y+.023,z-.023,.018],[x,y-.033,z,.013],[x*1.07,y-.068,z+.006,.006]],6);
      mn.ovo(i%2?"#c7a6ba":nacre,[x,y-.054,z+.007],[.027,.033,.028]);
    }
  }
  m.ovo(mar,[0,.620,.017],[.153,.105,.361]);
  m.ovo(sombra,[0,.564,.271],[.073,.028,.061],-.14);
  mt.galho(mar,[[0,.628,-.236,.073],[.052,.589,-.473,.044],[.128,.423,-.635,.025],[.214,.372,-.750,.009]],10);
  mt.folha("#6b96a0",[.072,.536,-.525],[.162,.551,-.589],[.241,.398,-.726],.031,nacre);
}
