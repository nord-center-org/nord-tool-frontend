import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const couro="#593530", latão="#aa864b", sombra="#44372c";
type Anel=[number,number,number,number,number];

function couroVivo(m:BancadaMob,anéis:Anel[],tom:string){
  const n=26,p:number[]=[],c:number[]=[],ix:number[]=[];
  const base=new T.Color(tom), raiz=new T.Color("#352821"), luz=new T.Color("#a88161");
  for(let i=0;i<anéis.length;i++){
    const [z,y,larg,alt,pele]=anéis[i];
    for(let j=0;j<n;j++){
      const a=j/n*Math.PI*2,v=1+Math.sin(j*4.7+i*.71)*.023+Math.cos(j*2.74+i)*.016;
      p.push(Math.cos(a)*larg*v,y+Math.sin(a)*alt*v,z);
      const cor=base.clone().lerp(raiz,.17*(1-Math.sin(a))).lerp(luz,pele*(.67+.18*Math.cos(j*2.5+i)));
      c.push(cor.r,cor.g,cor.b);
      if(i){const b=i*n+j,k=i*n+(j+1)%n;ix.push(b-n,k-n,b,k-n,k,b);}
    }
  }
  for(let j=1;j<n-1;j++){const a=(anéis.length-1)*n;ix.push(0,j,j+1,a,a+j+1,a+j);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#fff1de");
}

function lombada(m:BancadaMob,c:T.Group){
  for(let j=0;j<3;j++){
    const z=-.254+j*.151,y=.731+.042*j;
    m.galho(j===1?"#63403b":couro,[[-.309,y-.167,z,.054],[-.22,y-.022,z,.064],[0,y+.054,z,.067],[.218,y-.028,z,.064],[.307,y-.173,z,.052]],8);
    m.galho(latão,[[-.295,y-.157,z+.029,.009],[-.20,y+.028,z+.029,.011],[0,y+.116,z+.029,.012],[.20,y+.024,z+.029,.010],[.298,y-.160,z+.029,.010]],6);
    for(const s of [-1,1]){
      const x=s*.298;const b=m.malha(new RoundedBoxGeometry(.044,.132,.122,2,.015),latão,[x,y-.155,z]);b.rotation.z=s*.26;
      m.ovo(sombra,[s*.322,y-.16,z],[.015,.036,.038]);
    }
  }
  for(let i=0;i<13;i++){
    const z=-.44+i*.065,y=.725+(1-(z/.60)**2)*.18;
    const junta=new T.Group(),q=new T.Group();junta.name="biblioteca:javali:crina:"+i;junta.position.set(0,y-.06,z);q.position.copy(junta.position).negate();junta.add(q);c.add(junta);
    bancadaMob(q).galho(i%3===0?"#8d7055":"#562d26",[[0,y-.06,z,.044],[-.019,y+.025,z-.034,.037],[.018,y+.083,z-.078,.020],[.013,y+.086,z-.109,.005]],6);
  }
}
export function javaliFechos(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:javali:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.492,-.19]),m=bancadaMob(c),cab=junta(c,"cabeca",[0,.56,.308]),mh=bancadaMob(cab);
  couroVivo(m,[[-.59,.402,.012,.03,0],[-.51,.425,.123,.125,.08],[-.39,.46,.262,.277,.16],[-.19,.492,.315,.315,.22],[.055,.531,.336,.318,.19],[.23,.553,.330,.290,.22],[.377,.581,.246,.251,.16],[.44,.59,.144,.158,.07],[.50,.591,.021,.038,.04]],"#735043");
  couroVivo(mh,[[.308,.560,.228,.194,.08],[.467,.588,.225,.209,.13],[.568,.529,.183,.174,.19],[.677,.404,.133,.113,.25],[.802,.364,.139,.079,.19],[.853,.357,.125,.057,.12]],"#805945");
  mh.ovo("#513333",[0,.367,.852],[.132,.069,.033]);
  for(const s of [-1,1]){
    mh.ovo("#241e1a",[s*.072,.385,.879],[.035,.019,.011]);
    mh.ovo("#302624",[s*.158,.566,.585],[.036,.038,.027]);
    mh.ovo("#c5904c",[s*.170,.568,.601],[.025,.019,.014]);
    mh.ovo("#28211b",[s*.178,.567,.615],[.008,.016,.006]);
    mh.galho("#50392c",[[s*.11,.622,.561,.029],[s*.166,.616,.583,.027],[s*.20,.589,.572,.019]],7);
    for(let i=0;i<6;i++){
      const y=.514+i*.025,z=.498+i*.009,x=s*(.177-.006*i);
      mh.galho(i%2?"#645043":"#9c7354",[[x,y,z,.003],[x+s*.009,y+.021,z-.016,.003],[x+s*.009,y+.034,z-.042,.001]],4);
    }
    bancadaMob(junta(cab,"orelha:"+s,[s*.146,.649,.384])).folha("#67443c",[s*.146,.649,.384],[s*.239,.845,.363],[s*.311,.848,.294],.088,"#9d7161");
    mh.galho("#ceb18c",[[s*.134,.34,.659,.046],[s*.211,.345,.716,.041],[s*.239,.412,.766,.030],[s*.229,.505,.781,.015],[s*.199,.537,.762,.002]],10);
    for(const z of [-.35,.265]){
      const front=z>0;
      const k=front?"d":"t",p:[number,number,number]=[s*.188,.486,z],q:[number,number,number]=[s*.253,.326,z-(front?.015:.088)],a=junta(c,"coxa:"+s+":"+k,p),b=junta(a,"joelho:"+s+":"+k,q),pe=bancadaMob(junta(b,"pe:"+s+":"+k,[s*.282,.078,z+.019]));
      bancadaMob(a).galho(front?"#795441":"#6e4d3e",[[...p,.094],[...q,.091]],10);
      bancadaMob(b).ovo(front?"#795441":"#6e4d3e",q,[.092,.087,.093]);bancadaMob(b).galho(front?"#795441":"#6e4d3e",[[...q,.091],[s*.284,.145,z-(front?.052:.045),.053],[s*.282,.078,z+.019,.041]],10);
      for(const j of [-1,1])pe.malha(new RoundedBoxGeometry(.051,.086,.099,2,.016),sombra,[s*.282+j*.028,.046,z+.042]);
    }
  }
  lombada(m,c);
  bancadaMob(junta(c,"cauda",[0,.498,-.545])).galho("#8a6751",[[0,.498,-.545,.033],[.087,.466,-.613,.025],[.143,.519,-.649,.016],[.132,.569,-.626,.008]],7);
}
