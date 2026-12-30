import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const casca="#554853",fibra="#836b7f", osso="#c2a69d";
function aneis(m:BancadaMob,x:number,y:number,z:number,t:number,rotação:number){
  const g=new T.BufferGeometry(),p:number[]=[],index:number[]=[],rgb:number[]=[];
  const n=32,k=9, base=new T.Color("#c6969a"),mancha=new T.Color("#533a50");
  for(let i=0;i<=k;i++)for(let j=0;j<=n;j++){
    const u=i/k,a=(j/n*1.76-.88)*Math.PI,s=Math.sin(Math.PI*u);
    const r=(.13+.83*u)*t*(.82+.08*Math.sin(a*4+rotação)+.04*Math.cos(a*13+k*u));
    p.push(Math.sin(a)*r,t*(.045+u*.29+s*.17)+.013*Math.sin(a*5)*u**2,Math.cos(a)*r*.83+.053*u);
    const c=base.clone().lerp(mancha,.32+.18*Math.max(0,Math.sin(u*24+a*2))+.25*u**3);
    rgb.push(c.r,c.g,c.b);
    if(i&&j){const l=i*(n+1)+j;index.push(l-n-2,l-n-1,l,l-n-2,l,l-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(index);g.computeVertexNormals();
  const o=m.malha(g,"#ffeddf",[x,y,z]);o.rotation.set(.15,rotação,.15*x);
}
export function guardiaoOrelhas(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:guardiao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.43,.008]),m=bancadaMob(c),head=junta(c,"cabeca",[0,1.02,.186]),mh=bancadaMob(head);
  m.galho(casca,[[0,.43,.008,.175],[.019,.662,-.075,.222],[.043,.916,-.03,.245],[.025,1.045,.056,.163]],14);
  mh.ovo("#584d5e",[0,1.02,.186],[.17,.170,.143],.22);
  mh.ovo("#453442",[0,.983,.285],[.13,.062,.046]);
  mh.galho(osso,[[-.10,1.05,.288,.031],[0,1.076,.307,.039],[.10,1.053,.286,.028]],8);
  for(const s of [-1,1]){
    mh.olho(s*.065,1.012,.327,.032,"#e6bb94");
    const l=junta(c,"coxa:"+s,[s*.163,.570,.043]),k=junta(l,"joelho:"+s,[s*.191,.382,.020]),mk=bancadaMob(k);
    bancadaMob(l).galho(casca,[[s*.163,.570,.043,.091],[s*.191,.382,.020,.097]],10);mk.ovo(casca,[s*.191,.382,.020],[.098,.096,.099]);mk.galho(casca,[[s*.191,.382,.020,.097],[s*.185,.169,-.035,.076],[s*.183,.058,.083,.062]],10);
    for(let j=-1;j<=1;j++)mk.galho(fibra,[[s*.185+j*.035,.061,.069,.031],[s*.208+j*.056,.029,.162,.023],[s*.218+j*.057,.013,.218,.007]],7);
    const direita=s>0;
    const a=junta(c,"ombro:"+s,[s*.203,.962,.037]),b=junta(a,"cotovelo:"+s,[s*.408,.566,.117]),ma=bancadaMob(a),mb=bancadaMob(b);
    ma.galho(casca,[[s*.203,.962,.037,.115],[s*.350,.803,.061,.132],[s*.408,.566,.117,.125]],12);mb.ovo(casca,[s*.408,.566,.117],[.126,.127,.124]);mb.galho(casca,[[s*.408,.566,.117,.125],[s*.508,.362+(direita?.175:0),.267,.101]],12);
    mb.ovo("#726173",[s*.522,.348+(direita?.175:0),.321],[.135,.124,.104],.31);
    for(let j=0;j<3;j++)mb.galho(osso,[[s*(.45+j*.069),.348+(direita?.175:0),.377,.032],[s*(.452+j*.081),.247+(direita?.175:0),.422,.026],[s*(.467+j*.084),.225+(direita?.175:0),.365,.007]],7);
    ma.galho("#a789a0",[[s*.185,.979,.103,.027],[s*.355,.823,.172,.021],[s*.442,.590,.208,.015]],6);mb.galho("#a789a0",[[s*.442,.590,.208,.015],[s*.518,.434+(direita?.16:0),.356,.011]],6);
    const fans=junta(c,"leque:"+s,[s*.188,.953,-.104]),mf=bancadaMob(fans);mf.galho("#826778",[[s*.188,.953,-.104,.039],[s*.314,1.013,-.071,.028],[s*.286,1.121,-.13,.022],[s*.245,1.199,-.172,.014]],8);
    aneis(bancadaMob(junta(fans,"copa:"+s+":0",[s*.327,1.00,-.063])),s*.327,1.00,-.063,.228,s*.93);
    aneis(bancadaMob(junta(fans,"copa:"+s+":1",[s*.285,1.107,-.127])),s*.285,1.107,-.127,.194,s*.77);
    aneis(bancadaMob(junta(fans,"copa:"+s+":2",[s*.246,1.186,-.179])),s*.246,1.186,-.179,.148,s*.67);
    for(let j=0;j<3;j++)m.galho(fibra,[[s*(.063+j*.022),.525,.092,.011],[s*(.116+j*.017),.705,.150,.011],[s*(.142+j*.017),.909,.161,.008]],5);
  }
  const mf=bancadaMob(junta(c,"central",[.006,.817,-.143]));mf.galho(fibra,[[.006,.817,-.143,.047],[.023,1.101,-.186,.046],[.026,1.215,-.179,.026]],9);
  aneis(mf,.026,1.214,-.179,.204,3.0);
}
