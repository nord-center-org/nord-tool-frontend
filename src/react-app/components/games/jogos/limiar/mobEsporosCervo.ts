import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const pelo="#685b67",escuro="#453846",osso="#c0a392",carne="#a48b8d";
type P=[number,number,number,number];
function galhada(m:BancadaMob,s:number){
  m.galho(escuro,[[s*.111,1.222,.390,.030],[s*.172,1.354,.317,.026],[s*.241,1.457,.210,.023],[s*.292,1.526,.07,.013],[s*.318,1.592,-.024,.004]],9);
  const pontos:P[]=[];
  for(let j=0;j<4;j++){
    const f=j/3,x=s*(.151+.133*f),y=1.309+.213*f,z=.34-.286*f;
    const ponta:P=[x+s*(.074-.011*j),y+.155-.02*j,z+.081,.004];pontos.push(ponta);
    m.galho(osso,[[x,y,z,.017],[x+s*.049,y+.073,z+.043,.013],ponta],7);
    if(j!==2)m.galho(carne,[[x+s*.039,y+.062,z+.039,.011],[x+s*.101,y+.091,z+.007,.006],[x+s*.123,y+.131,z+.036,.002]],5);
  }
  for(let i=0;i<3;i++){
    const [x,y,z]=pontos[i];const t=.034+i*.007;
    m.galho("#b4819b",[[x-s*.019,y-.030,z-.022,.013],[x,y,z,.008],[x+s*.021,y+.037,z+.02,.005]],5);
    const g=new T.LatheGeometry([new T.Vector2(.001,-.008),new T.Vector2(t,-.003),new T.Vector2(t*.84,.013),new T.Vector2(t*.4,.027),new T.Vector2(.002,.034)],16);
    m.malha(g,i===1?"#d69bb0":"#a66e98",[x+s*.021,y+.032,z+.020]).rotation.z=s*-.34;
  }
}
export function cervoMicelio(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:cervo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.753,-.052]),m=bancadaMob(c),neck=junta(c,"pescoco",[0,.804,.199]),mn=bancadaMob(neck),head=junta(neck,"cabeca",[.012,1.090,.376]),mh=bancadaMob(head);
  const torso=new T.SphereGeometry(1,32,22),p=torso.getAttribute("position");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),peito=Math.exp(-((z-.54)**2)*8),traseira=Math.exp(-((z+.57)**2)*12);
    p.setXYZ(i,x*(.210+.070*peito+.039*traseira),.753+y*(.215+.084*peito+.065*traseira)+z*.014,z*.522-.052);
  }
  torso.computeVertexNormals();m.malha(torso,pelo);
  mn.galho(pelo,[[0,.804,.199,.146],[0,.952,.320,.121],[.012,1.090,.376,.084]],11);
  mh.ovo(pelo,[.013,1.157,.409],[.126,.103,.130],-.19);
  mh.ovo("#826c73",[.015,1.104,.529],[.091,.065,.137],.32);
  mh.ovo(escuro,[.014,1.081,.641],[.076,.040,.027]);
  bancadaMob(junta(c,"cauda",[0,.851,-.470])).galho(escuro,[[0,.851,-.470,.044],[-.046,.827,-.557,.030],[-.082,.761,-.596,.008]],6);
  for(const s of [-1,1]){
    galhada(bancadaMob(junta(head,"galhada:"+s,[s*.111,1.222,.390])),s);
    bancadaMob(junta(head,"orelha:"+s,[s*.090,1.225,.349])).folha(pelo,[s*.090,1.225,.349],[s*.207,1.271,.371],[s*.261,1.241,.329],.045,carne);
    mh.olho(s*.101,1.165,.489,.026,"#e7c6a1");
    for(const z of [-.351,.232]){
      const a=z>0;
      const k=a?"d":"t",p:[number,number,number]=[s*.151,.750,z],q:[number,number,number]=[s*.167,.451,z-(a?.013:.066)],r:[number,number,number]=[s*.176,.279,z-(a?.018:.098)],l=junta(c,"coxa:"+s+":"+k,p),j=junta(l,"joelho:"+s+":"+k,q),e=junta(j,"tornozelo:"+s+":"+k,r),pe=bancadaMob(e);
      bancadaMob(l).galho(pelo,[[...p,.084],[...q,.057]],9);bancadaMob(j).ovo(pelo,q,[.059,.06,.059]);bancadaMob(j).galho(pelo,[[...q,.057],[...r,.038]],9);pe.ovo(pelo,r,[.04,.041,.04]);pe.galho(pelo,[[...r,.038],[s*.179,.144,z-.009,.028],[s*.182,.060,z+.005,.031]],9);
      for(const dx of [-.021,.021])pe.ovo(escuro,[s*.183+dx,.039,z+.030],[.024,.038,.052],-.059);
    }
    for(let j=0;j<7;j++){
      const z=-.338+j*.081,y=.788+.034*Math.sin(j*1.22),x=s*(.194+.027*Math.sin(j*.41));
      m.galho(j%2?"#b58c9e":"#c9a6af",[[x,y,z,.005],[x+s*.009,y+.026,z+.015,.008],[x+s*.005,y+.069,z+.038,.004]],5);
    }
  }
}
