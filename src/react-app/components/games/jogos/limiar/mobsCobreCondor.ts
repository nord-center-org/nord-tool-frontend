import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {ferro,osso,pele,placaCobre,type P} from "./mobsCobreFormas.ts";
import {pluma} from "./mobsCobreAndorinha.ts";
import {pelagem} from "./mobsCobreCabra.ts";

function colar(m:BancadaMob){
 const g=new T.TorusGeometry(.224,.088,12,42),p=g.getAttribute("position"),cores:number[]=[];
 const luz=new T.Color("#d1c3a6"),sombra=new T.Color("#756d60");
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(y,x);
   p.setXYZ(i,x*(1+.060*Math.sin(a*16)),y*(1+.060*Math.cos(a*19)),z+.023*Math.sin(a*17));
   const c=sombra.clone().lerp(luz,.59+.21*Math.sin(a*17)+.13*Math.cos(z*78+a*3));
   cores.push(c.r,c.g,c.b);
 }
 g.setAttribute("color",new T.Float32BufferAttribute(cores,3));g.computeVertexNormals();
 m.malha(g,"#fff4e1",[0,1.077,.225]).rotation.x=1.18;
}
function junta(pai:T.Group,n:string,p:P){const j=new T.Group(),q=new T.Group();j.name="cobre:condor:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;}
function asa(g:T.Group,s:number){
 const pulso=s===1?.19:0,m=bancadaMob(g);
 pelagem(m,[[s*.166,1.017,-.176,.095,.138],[s*.523,1.200+pulso,-.159,.109,.151],[s*.895,1.268+pulso,-.222,.079,.117],[s*1.117,1.240+pulso,-.287,.032,.085]],"#3d3836","#635450",18);
 for(let j=0;j<8;j++){const t=j/7,x=.350+.726*t,y=1.155+.126*t+pulso*t,p:P=[s*x,y,-.159-t*.07];pluma(bancadaMob(junta(g,"pena:"+s+":"+j,p)),[p,[s*(x+.229),y+.023,-.438-t*.145],[s*(x+.287),y-.243+t*.10,-.868-t*.042]],.139-.043*t,j%2?"#4d4341":"#534a43","#88735f",s);}
 for(let i=0;i<7;i++){const t=i/6,x=.971+t*.159,y=1.261+pulso+.02*Math.sin(i),p:P=[s*x,y,-.242-i*.019];pluma(bancadaMob(junta(g,"pena:"+s+":"+(8+i),p)),[p,[s*(1.31+t*.313),y+.087-t*.054,-.305-i*.081],[s*(1.696+t*.221),y+.08-t*.41,-.403-i*.112]],.13-.047*t,i>3?"#6c4b3d":"#484341",i>3?"#b28465":"#746256",s);}
 for(let j=0;j<7;j++){const x=.324+j*.129,y=1.235+j*.0103+pulso,p:P=[s*x,y,-.119];pluma(bancadaMob(junta(g,"pena:"+s+":"+(15+j),p)),[p,[s*(x+.147),y+.038,-.256],[s*(x+.203),y-.022,-.438-j*.047]],.089,"#645952","#93856f",s);}
 for(let j=0;j<3;j++){const x=1.066+j*.167;placaCobre(m,[s*x,1.299+pulso-j*.005,-.283-j*.06],[.097,.041,.148],.24,-s*.087,6);}
}
export function condor(g:T.Group){
 const c=junta(g,"corpo",[0,.870,-.160]),m=bancadaMob(c);pelagem(m,[[0,.739,-.705,.107,.112],[0,.841,-.499,.326,.336],[0,.870,-.160,.434,.391],[0,.912,.191,.343,.326],[0,1.016,.353,.151,.152]],"#3b3436","#61534c",24);
 const pesc=junta(c,"pescoco",[0,.977,.182]),p=bancadaMob(pesc);pelagem(p,[[0,.977,.182,.236,.176],[0,1.195,.280,.147,.136],[0,1.395,.369,.102,.119],[0,1.495,.431,.125,.132]],"#7b5650","#a57661",19);colar(p);
 const cab=junta(pesc,"cabeca",[0,1.495,.431]),h=bancadaMob(cab);pelagem(h,[[0,1.539,.350,.101,.128],[0,1.547,.518,.149,.133],[0,1.517,.647,.106,.104]],"#8d5e58","#be8f76",16);h.galho(osso,[[0,1.480,.602,.088],[0,1.461,.740,.080],[0,1.354,.789,.015]],9);h.galho(pele,[[0,1.444,.621,.056],[0,1.407,.735,.047]],7);
 for(const s of [-1,1]){h.ovo("#644946",[s*.117,1.548,.586],[.050,.045,.038]);h.ovo("#bbaa70",[s*.143,1.549,.609],[.023,.025,.018]);h.ovo("#272527",[s*.151,1.55,.624],[.012,.017,.006]);h.galho("#845952",[[s*.101,1.59,.552,.027],[s*.143,1.591,.607,.021],[s*.135,1.571,.640,.008]],8);asa(junta(c,"asa:"+s,[s*.166,1.017,-.176]),s);
   const z=s*.124,perna=junta(c,"coxa:"+s,[s*.180,.711,-.037]);bancadaMob(perna).galho(pele,[[s*.180,.711,-.037,.103],[s*.251,.438,z-.106,.066]],9);const j=junta(perna,"joelho:"+s,[s*.251,.438,z-.106]);bancadaMob(j).galho(pele,[[s*.251,.438,z-.106,.066],[s*.300,.111,z+.074,.045]],9);
   const pe=bancadaMob(junta(j,"pe:"+s,[s*.300,.110,z+.074]));for(let j=0;j<4;j++){const d=j===3?-1:1,dx=(j-1)*.073;pe.galho("#756352",[[s*.300,.110,z+.074,.044],[s*.32+dx,.061,z+.074+d*.137,.034],[s*.34+dx,.037,z+.084+d*.223,.022]],7);pe.galho(ferro,[[s*.34+dx,.043,z+.084+d*.219,.023],[s*.342+dx,.053,z+.084+d*.276,.017],[s*.343+dx,.014,z+.084+d*.303,.007]],7);}
 }
 const ta=bancadaMob(junta(c,"cauda",[0,.729,-.562]));for(let i=-3;i<=3;i++){const p:P=[i*.034,.729,-.562],q:P=[i*.089,.702,-.864],r:P=[i*.101,.666,-1.06+Math.abs(i)*.043];pluma(ta,[p,q,r],.089,"#4d4442","#897565",i/3);}
}
