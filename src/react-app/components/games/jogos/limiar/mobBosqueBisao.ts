import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const casca="#5c5443",musgo="#556c54",chifre="#b6b195",chão="#3d483c";
function couraca(m:BancadaMob,s:number,j:number){
  const g=new T.BufferGeometry(),p:number[]=[],rgb:number[]=[],idx:number[]=[],a=new T.Color("#4c6859"),b=new T.Color("#a5b184");
  for(let i=0;i<=16;i++)for(let k=0;k<=8;k++){
    const u=i/16,v=k/8,w=Math.sin(Math.PI*u)**.58,x=s*(.014+v*(.347-.019*j)),z=.31-j*.135+u*.102-.113*v*v;
    const y=.964-j*.024-(.187+.059*w)*v*v+.017*Math.sin(v*15+u*31+j);
    p.push(x,y,z);
    const d=a.clone().lerp(b,.16+.33*v+.13*Math.sin(u*29+v*34+j)**2);
    rgb.push(d.r,d.g,d.b);
    if(i&&k){const l=i*9+k;idx.push(l-10,l-9,l,l-10,l,l-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();m.malha(g,"#efe4cf");
}
export function bisaoRaizSuspensa(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:bisao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.622,-.158]),m=bancadaMob(c),cab=junta(c,"cabeca",[0,.546,.479]),mh=bancadaMob(cab);
  m.ovo(casca,[0,.622,-.158],[.289,.287,.493],-.09);
  m.ovo("#675948",[0,.643,.199],[.329,.312,.310],.16);
  mh.ovo(casca,[0,.546,.479],[.242,.248,.207],-.31);
  mh.ovo("#827761",[0,.418,.603],[.164,.106,.144]);
  mh.ovo(chão,[0,.437,.724],[.145,.061,.039]);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)couraca(bancadaMob(junta(c,"folha:"+s+":"+j,[s*.014,.964-j*.024,.31-j*.135])),s,j);
    mh.galho(chifre,[[s*.172,.670,.512,.069],[s*.275,.632,.541,.057],[s*.365,.520,.592,.047],[s*.389,.377,.643,.032],[s*.361,.280,.689,.015],[s*.318,.275,.715,.004]],10);
    mh.olho(s*.163,.551,.617,.034,"#eaaf76");
    mh.galho(chão,[[s*.089,.582,.635,.026],[s*.155,.608,.615,.026],[s*.191,.589,.581,.017]],7);
    bancadaMob(junta(cab,"orelha:"+s,[s*.163,.640,.408])).folha(musgo,[s*.163,.640,.408],[s*.238,.730,.339],[s*.294,.722,.285],.056,"#899879");
    for(const z of [-.415,.274]){
      const k=z>0?"d":"t",p:[number,number,number]=[s*.196,.542,z],q:[number,number,number]=[s*.237,.315,z-.034],a=junta(c,"coxa:"+s+":"+k,p),b=junta(a,"joelho:"+s+":"+k,q),ma=bancadaMob(a),mb=bancadaMob(b),mp=bancadaMob(junta(b,"pe:"+s+":"+k,[s*.255,.074,z+.062]));
      ma.ovo(casca,p,[.114,.119,.114]);ma.galho(casca,[[...p,.112],[...q,.083]],10);mb.ovo(casca,q,[.087,.088,.087]);mb.galho(casca,[[...q,.083],[s*.241,.161,z-.025,.064],[s*.255,.074,z+.062,.063]],10);
      for(const dx of [-.034,.034])mp.ovo(chão,[s*.249+dx,.047,z+.080],[.038,.044,.066],.12);
    }
    for(let j=0;j<3;j++){
      const z=-.445+j*.222,x=s*(.183+.016*j);
      const mf=bancadaMob(junta(c,"ramo:"+s+":"+j,[x,.85-j*.029,z]));mf.galho(musgo,[[x,.85-j*.029,z,.024],[x+s*.079,.791-j*.018,z+.037,.021],[x+s*.101,.723-j*.014,z+.055,.012]],6);
      mf.folha("#919d70",[x+s*.084,.787-j*.018,z+.039],[x+s*.151,.745-j*.014,z+.078],[x+s*.170,.702-j*.014,z+.101],.030,"#b8bb87");
    }
  }
  bancadaMob(junta(c,"cauda",[0,.661,-.574])).galho(casca,[[0,.661,-.574,.041],[.099,.530,-.649,.027],[.126,.391,-.638,.019],[.172,.334,-.604,.007]],7);
}
