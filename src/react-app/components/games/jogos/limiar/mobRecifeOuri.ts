import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const roxo="#4b485f", mar="#467779", latão="#a27f6f", osso="#cab4a2";
export function ouricoAbobada(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:ourico:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.365,-.095]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.246,.248]),mh=bancadaMob(h);

  const geo=new T.SphereGeometry(1,44,28),p=geo.getAttribute("position"),cores:number[]=[];
  const c0=new T.Color("#3a4d67"),c1=new T.Color("#a77884"),c2=new T.Color("#508b86");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),r=.99+.033*Math.cos(a*5+y*1.1)+.022*Math.sin(a*10-y*15);
    p.setXYZ(i,x*.395*r,y*.27,z*.415*r);
    const c=c0.clone().lerp(c1,.45+.27*Math.cos(a*5+y)).lerp(c2,.14+.20*Math.sin(a*10-y*15)**2+.19*Math.max(0,-y));
    cores.push(c.r,c.g,c.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(cores,3));geo.computeVertexNormals();m.malha(geo,"#e6d6cf",[0,.365,-.095]);
  const baseEspinho=new T.DodecahedronGeometry(1,0);
  for(let j=0;j<4;j++)for(let k=0;k<12;k++){
    const a=(k+(j%2)*.42)*Math.PI/6, y=.389+j*.063, r=.39*Math.sqrt(1-((y-.365)/.27)**2), z=-.095;
    const x0=r*Math.cos(a),z0=r*Math.sin(a), l=.11+.12*Math.sin(a*2.5+j*1.3)**2;
    if(j===0&&z0>.254)continue;
    const me=bancadaMob(artic(c,"espinho:"+j+":"+k,[x0,y,z+z0]));me.malha(baseEspinho,j%2?mar:latão,[x0,y,z+z0]).scale.set(.040,.025,.036);
    me.galho(j%2?osso:"#ab8b87",[[x0*.97,y,z+z0*.97,.025],[x0+Math.cos(a)*l*.61,y+.051+j*.017,z+z0+Math.sin(a)*l*.61,.016],[x0+Math.cos(a+.19)*l,y+.070+j*.024,z+z0+Math.sin(a+.19)*l,.003]],6);
  }
  mh.ovo(roxo,[0,.246,.248],[.179,.113,.172],-.29);
  mh.ovo("#607976",[0,.208,.371],[.123,.062,.082],-.10);
  for(const s of [-1,1]){
    mh.olho(s*.092,.280,.383,.031,"#dbc6a5");
    mh.galho(mar,[[s*.041,.326,.367,.021],[s*.102,.339,.334,.032],[s*.151,.291,.335,.025]],8);
    for(let k=0;k<4;k++){
      const z=.206-k*.147,x=s*(.208+.066*Math.sin(k*.72));
      const mp=bancadaMob(artic(c,"pata:"+s+":"+k,[x,.263,z]));mp.galho(roxo,[[x,.263,z,.055],[x+s*.139,.176,z-.021,.037],[x+s*.156,.055,z+.040,.027],[x+s*.185,.026,z+.085,.014]],8);
      mp.ovo(latão,[x+s*.132,.172,z-.011],[.052,.040,.046]);
      mp.ovo(mar,[x+s*.173,.033,z+.058],[.045,.025,.064]);
    }
    for(let k=0;k<5;k++)mh.ovo("#bb9a86",[s*(.065+.012*k),.253+.007*Math.sin(k),.417-.009*k],[.010,.008,.007]);
  }
}
