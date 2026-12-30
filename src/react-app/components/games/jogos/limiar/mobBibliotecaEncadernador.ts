import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const ebano="#4a3027", cobre="#a27b58", ferro="#514744", casca="#5d4533";
type P=[number,number,number];

function madeira(m:BancadaMob,dim:P,p:P){
  const g=new RoundedBoxGeometry(...dim,3,.031), b=g.getAttribute("position"), rgb:number[]=[];
  const escuro=new T.Color("#4a2a20"), claro=new T.Color("#a8734c");
  for(let i=0;i<b.count;i++){
    const x=b.getX(i), y=b.getY(i), z=b.getZ(i), eixo=dim[1]>dim[0]?x:y;
    const v=.45+.23*Math.sin(eixo*79+Math.sin(z*12+y*21)*1.35)+.17*Math.sin(eixo*157-z*15+x*7);
    const tom=escuro.clone().lerp(claro,v);
    rgb.push(tom.r,tom.g,tom.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
  return m.malha(g,"#fff1de",p);
}
function pino(m:BancadaMob,x:number,y:number,z:number){
  const a=m.malha(new T.CylinderGeometry(.024,.026,.017,8),cobre,[x,y,z]);a.rotation.x=Math.PI/2;
  const b=m.malha(new T.BoxGeometry(.026,.0038,.004),"#655040",[x,y,z+.012]);b.rotation.z=.34+z*2;
}
function prensa(m:BancadaMob,parafuso:BancadaMob,prato:BancadaMob){
  madeira(m,[.84,.145,.49],[0,.660,.015]);
  madeira(m,[.89,.135,.50],[0,1.187,.015]);
  for(const s of [-1,1]){
    madeira(m,[.117,.48,.473],[s*.35,.944,.015]).rotation.z=s*.024;
    for(const y of [.657,1.184])for(const z of [.269,-.239])pino(m,s*.334,y,z);
  }
  for(let i=0;i<4;i++){
    const y=1.148+i*.022,x=-.27+.092*i;
    m.galho(i%2===0?"#87593b":"#58342b",[[x-.018,y,.268,.002],[x+.096,y+.004,.266,.004],[x+.205,y-.002,.265,.003],[x+.258,y+.002,.265,.001]],4);
    m.galho("#855740",[[x-.013,y-.512,-.232,.002],[x+.111,y-.509,-.231,.004],[x+.199,y-.514,-.232,.002]],4);
  }
  const f=parafuso.malha(new T.CylinderGeometry(.056,.056,.44,14),ferro,[0,1.241,.04]);f.material.metalness=.28;
  const rosca:[number,number,number,number][]=[];
  for(let i=0;i<=30;i++){
    const a=i/30*9*Math.PI;
    rosca.push([Math.cos(a)*.058,1.116+i*.0117,.04+Math.sin(a)*.058,.012]);
  }
  parafuso.galho(cobre,rosca,5);
  parafuso.ovo(ebano,[0,1.45,.04],[.083,.049,.082]);
  parafuso.galho(cobre,[[-.286,1.432,.04,.017],[0,1.461,.04,.018],[.269,1.488,.04,.016]],8);
  for(const s of [-1,1])parafuso.ovo(ebano,[s*.28,1.461+s*.028,.04],[.047,.039,.037]);
  madeira(prato,[.52,.056,.34],[0,.974,.05]);
}
function codice(m:BancadaMob){
  const capa=(y:number)=>m.malha(new RoundedBoxGeometry(.53,.038,.38,2,.014),"#783e34",[.015,y,.070]);
  capa(.751);capa(.915);
  const g=new T.PlaneGeometry(.49,.145,29,14),p=g.getAttribute("position"),cor:number[]=[];
  const papel=new T.Color("#dfbc85"), fenda=new T.Color("#8d6545");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), l=.006*Math.cos(y*288+x*17)+.007*Math.sin(x*38+y*15);
    p.setZ(i,l);
    const c=papel.clone().lerp(fenda,Math.max(0,Math.cos(y*315+Math.sin(x*15)))*.44+.12*Math.sin(x*38)**2);
    cor.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(cor,3));g.computeVertexNormals();m.malha(g,"#fff8df",[.014,.833,.259]);
  m.malha(new RoundedBoxGeometry(.49,.155,.344,2,.019),"#bc9365",[.015,.833,.067]);
  for(const s of [-1,1])m.olho(s*.089,.852,.280,.033,"#f0a94d");
  m.galho("#6f3e36",[[.062,.765,.274,.013],[.075,.722,.287,.014],[.054,.688,.294,.011]],6);
}
function raizes(c:T.Group,s:number){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:encadernador:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const a=junta(c,"braco:"+s,[s*.363,1.08,.04]),b=junta(a,"cotovelo:"+s,[s*.591,.633,.132]),m=bancadaMob(a),mb=bancadaMob(b),l=junta(c,"coxa:"+s,[s*.249,.650,-.023]),j=junta(l,"joelho:"+s,[s*.319,.342,-.173]),ml=bancadaMob(l),mj=bancadaMob(j);
  m.galho(casca,[[s*.363,1.08,.04,.081],[s*.49,.907,.066,.086],[s*.591,.633,.132,.070]],10);mb.galho(casca,[[s*.591,.633,.132,.070],[s*.613,.405,.237,.055],[s*.687,.307,.272,.040]],10);
  m.galho("#8d6346",[[s*.374,1.077,.108,.025],[s*.50,.870,.136,.022],[s*.589,.633,.191,.016]],7);mb.galho("#8d6346",[[s*.589,.633,.191,.016],[s*.619,.413,.293,.010]],7);
  for(let i=0;i<3;i++)mb.galho(ebano,[[s*.66,.319,.253+i*.025,.029],[s*(.73+i*.013),.275,.29+i*.031,.025],[s*(.72+i*.018),.197,.359+i*.021,.010]],7);
  const curva:[number,number,number,number][]=[[s*.249,.650,-.023,.119],[s*.270,.502,-.099,.114],[s*.319,.342,-.173,.091],[s*.291,.156,-.030,.073],[s*.330,.053,.112,.051]];
  ml.galho(casca,curva.slice(0,3),11);mj.galho(casca,curva.slice(2),11);
  for(let i=0;i<3;i++)mj.galho(i===1?"#9a704b":"#754f37",[[s*(.246+i*.046),.343,-.095,.023],[s*(.272+i*.026),.151,.005,.024],[s*(.272+i*.057),.036,.126,.025],[s*(.233+i*.092),.018,.254-i*.023,.009]],7);
  ml.galho("#3d4634",[[s*.306,.565,-.152,.022],[s*.391,.425,-.172,.024]],7);mj.galho("#3d4634",[[s*.391,.425,-.172,.024],[s*.367,.157,-.078,.018],[s*.458,.032,-.004,.016]],7);
}

export function encadernadorRaiz(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:encadernador:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.65,.015]),m=bancadaMob(c);
  prensa(m,bancadaMob(junta(c,"parafuso",[0,1.241,.04])),bancadaMob(junta(c,"prato",[0,.974,.05])));codice(m);
  for(const s of [-1,1]){
    raizes(c,s);
    m.galho("#727451",[[s*.455,1.034,-.013,.013],[s*.468,1.123,.131,.011],[s*.353,1.240,.229,.009],[s*.208,1.275,.252,.006]],6);
    for(let j=0;j<3;j++){
      const x=s*(.239+j*.048),y=1.265-j*.013,z=.24-j*.012;
      m.folha(j===1?"#858252":"#65704b",[x,y,z],[x+s*.052,y+.053,z+.026],[x+s*.076,y+.066,z-.016],.028,"#aca172");
    }
  }
}
