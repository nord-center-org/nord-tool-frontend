import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const plumagem="#373341", cálamo="#9f9269", pena="#5d6573";
type V=[number,number,number];
function pluma(m:BancadaMob,raiz:V,meio:V,ponta:V,larg:number,tom:string){
  const g=new T.BufferGeometry(),p:number[]=[],ix:number[]=[],rgb:number[]=[];
  const a=new T.Vector3(...raiz),b=new T.Vector3(...meio),c=new T.Vector3(...ponta),dir=c.clone().sub(a).normalize();
  const lado=new T.Vector3(-dir.z,0,dir.x).normalize();
  const base=new T.Color(tom),brilho=new T.Color("#a1a6af");
  for(let i=0;i<=12;i++){
    const u=i/12,v=Math.sin(Math.PI*u**.74)**.72;
    const centro=a.clone().multiplyScalar((1-u)**2).addScaledVector(b,2*u*(1-u)).addScaledVector(c,u*u);
    for(let j=0;j<5;j++){
      const k=(j-2)*.5;
      const q=centro.clone().addScaledVector(lado,larg*v*k*(k<0?1:.77));
      q.y+=v*.020*(1-k*k)+Math.sin(i*5.9+j*.83)*.003*u;
      p.push(q.x,q.y,q.z);
      const co=base.clone().lerp(brilho,.05+.21*Math.max(0,Math.sin(i*3.8-j*1.6))+.23*(1-Math.abs(k)));
      rgb.push(co.r,co.g,co.b);
      if(i&&j){const n=i*5+j;ix.push(n-6,n-5,n,n-6,n,n-1);}
    }
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();
  m.malha(g,"#dfd4e4");
  m.galho(cálamo,[[...raiz,.009],[...meio,.006],[ponta[0],ponta[1]+.011,ponta[2],.002]],4);
}
export function corvoTinteiro(g:T.Group){
 const junta=(pai:T.Group,n:string,p:V)=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:corvo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.725,-.05]),m=bancadaMob(c),head=junta(c,"cabeca",[0,.823,.13]),mh=bancadaMob(head);
  m.ovo(plumagem,[0,.725,-.05],[.202,.227,.346],-.43);
  mh.ovo("#574e58",[0,.823,.13],[.169,.221,.236],-.52);
  mh.ovo("#443d49",[0,.998,.234],[.144,.160,.181],.14);
  mh.galho("#6f6155",[[0,.982,.329,.084],[0,.965,.436,.060],[0,.968,.523,.033],[0,.935,.590,.007]],9);
  bancadaMob(junta(head,"mandibula",[0,.93,.355])).galho("#3a3441",[[0,.93,.355,.043],[0,.927,.467,.031],[0,.940,.571,.012]],7);
  for(const s of [-1,1]){
    mh.olho(s*.112,1.03,.342,.035,"#ffc974");
    mh.galho("#6c6372",[[s*.060,1.057,.329,.020],[s*.114,1.064,.331,.023],[s*.147,1.041,.305,.012]],7);
    const x=s*.114,mg=bancadaMob(junta(c,"garra:"+s,[x,.652,.119]));mg.galho("#63524f",[[x,.652,.119,.051],[x,.581,.167,.035],[s*.144,.484,.081,.023],[s*.169,.429,.030,.013]],7);
    for(let k=0;k<3;k++)mg.galho("#897869",[[s*.163,.429,.027,.014],[s*(.151+k*.029),.431,.111,.012],[s*(.143+k*.042),.394,.155,.004]],5);
    const a=junta(c,"asa:"+s,[s*.126,.834,.102]);bancadaMob(a).galho(plumagem,[[s*.126,.834,.102,.092],[s*.332,.873,.057,.081],[s*.535,.793,-.057,.055],[s*.692,.742,-.149,.036]],9);
    for(let k=0;k<7;k++){
      const u=k/6,x=.295+u*.394;
      pluma(bancadaMob(junta(a,"primaria:"+s+":"+k,[s*x,.843-u*.106,.062-u*.19])),[s*x,.843-u*.106,.062-u*.19],[s*(x+.128),.773-u*.038,-.167-u*.14],[s*(x+.138+u*.15),.558+u*.299,-.384-u*.154],.088-.017*u,k%2?plumagem:pena);
    }
    for(let k=0;k<5;k++){
      const x=.19+k*.081;
      pluma(bancadaMob(junta(a,"secundaria:"+s+":"+k,[s*x,.861-k*.016,.115-k*.032])),[s*x,.861-k*.016,.115-k*.032],[s*(x+.11),.869-k*.023,.008-k*.030],[s*(x+.189),.796-k*.031,-.167-k*.029],.068,pena);
    }
  }
  for(let j=-2;j<=2;j++)pluma(bancadaMob(junta(c,"cauda:"+j,[j*.031,.701,-.241])),[j*.031,.701,-.241],[j*.060,.635,-.404],[j*.077,.559,-.627+Math.abs(j)*.032],.048,plumagem);
  const mf=bancadaMob(junta(c,"frasco",[0,.806,.229]));mf.galho("#af8758",[[-.147,.806,.229,.013],[0,.755,.315,.013],[.151,.819,.234,.014]],7);
  const bule=mf.malha(new T.CylinderGeometry(.064,.087,.135,10),"#33434f",[0,.681,.313]);bule.material.roughness=.36;
  mf.malha(new T.CylinderGeometry(.057,.057,.053,9),"#ac8d58",[0,.762,.313]);
  const anel=mf.malha(new T.TorusGeometry(.068,.011,5,15),"#c9a477",[0,.74,.313]);anel.rotation.x=Math.PI/2;
}
