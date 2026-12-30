import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const casca="#4a5b52",açafrão="#b5a16d",fibra="#968f66", umbigo="#34443f";
type P=[number,number,number,number];
function cauda(m:BancadaMob){
  const pontos:P[]=[[0,.378,-.45,.112],[-.018,.535,-.629,.095],[.018,.778,-.652,.090],[.148,1.028,-.527,.073],[.264,1.114,-.321,.061],[.258,1.086,-.095,.044],[.153,1.022,.049,.037],[.093,.920,.103,.015]];
  m.galho(casca,pontos,11);
  const curva=new T.CatmullRomCurve3(pontos.map(([x,y,z])=>new T.Vector3(x,y,z)));
  for(let i=1;i<14;i++){
    const t=i/14,p=curva.getPointAt(t),r=.11-.068*t;
    const a=m.malha(new T.TorusGeometry(r,.011,6,16),i%3===0?açafrão:fibra,[p.x,p.y,p.z]);
    a.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),curva.getTangentAt(t).normalize());
  }
  m.galho("#b4bd88",[[.125,.993,.045,.028],[.099,.934,.095,.022],[.108,.868,.143,.014],[.143,.859,.191,.003]],8);
  for(let i=0;i<3;i++){const p=curva.getPointAt(.38+i*.15);
    m.folha("#8f9d75",[p.x,p.y+.043,p.z],[p.x-.097,p.y+.10,p.z+.022],[p.x-.161,p.y+.076,p.z+.046],.047,"#b6c48f");
  }
}
export function escorpiaoCipo(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:escorpiao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.311,-.049]),m=bancadaMob(c),tc=junta(c,"cauda",[0,.378,-.45]);
  m.ovo(umbigo,[0,.311,-.049],[.255,.158,.370]);
  for(let j=0;j<6;j++){const z=.233-j*.110,w=.173+.086*Math.sin((j+1)*Math.PI/7);
    m.ovo(j%2?"#6e8064":"#5d745e",[0,.401-.011*j,z],[w,.088,.096],-.08);
    for(const s of [-1,1]){
      m.galho(fibra,[[s*.033,.476-.010*j,z+.016,.009],[s*w*.80,.453-.010*j,z+.024,.011],[s*w,.407-.010*j,z+.031,.006]],5);
    }
  }
  m.ovo(casca,[0,.331,.325],[.192,.142,.183]);cauda(bancadaMob(tc));
  for(const s of [-1,1]){
    m.olho(s*.089,.378,.459,.031,"#e8cd87");
    m.galho(fibra,[[s*.034,.311,.450,.027],[s*.084,.264,.506,.024],[s*.061,.245,.538,.008]],7);
    for(let j=0;j<4;j++){
      const z=.228-j*.139,x=.313+j*.023;
      const a=junta(c,"pata:"+s+":"+j,[s*.171,.331,z]),b=junta(a,"joelho:"+s+":"+j,[s*(x+.101),.272,z-.109]),ma=bancadaMob(a),mb=bancadaMob(b);
      ma.galho(casca,[[s*.171,.331,z,.046],[s*x,.371,z-.086,.046],[s*(x+.101),.272,z-.109,.036]],9);mb.galho(casca,[[s*(x+.101),.272,z-.109,.036],[s*(x+.166),.061,z+.004,.023],[s*(x+.198),.011,z+.028,.005]],9);
      mb.ovo(fibra,[s*(x+.100),.269,z-.105],[.048,.043,.045]);
    }
    const a=junta(c,"braco:"+s,[s*.172,.315,.301]),b=junta(a,"pinça:"+s,[s*.484,.283,.544]),ma=bancadaMob(a),mb=bancadaMob(b);
    ma.galho(casca,[[s*.172,.315,.301,.079],[s*.328,.327,.368,.072],[s*.417,.274,.494,.057],[s*.484,.283,.544,.045]],9);
    mb.ovo("#778b72",[s*.494,.313,.585],[.112,.093,.127],.30);
    for(const v of [-1,1])bancadaMob(junta(b,"dedo:"+s+":"+v,[s*(.469+v*.051),.313,.627])).galho(fibra,[[s*(.469+v*.051),.313,.627,.061],[s*(.471+v*.091),.324,.719,.046],[s*(.464+v*.059),.345,.787,.022],[s*(.463+v*.015),.366,.789,.005]],9);
  }
}
