import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const couro="#815149", raiz="#5a3e36", marfim="#cead7d", dourado="#b8915d";
type P=[number,number,number];
function tomo(m:BancadaMob,p:P,ry:number,c:string){
  const a=m.malha(new RoundedBoxGeometry(.47,.138,.266,2,.017),marfim,p);
  const g=new T.Group();a.parent?.add(g);g.position.set(...p);g.rotation.set(.06,ry,.035);g.add(a);a.position.set(0,0,0);
  for(const s of [-1,1]){
    const o=m.malha(new RoundedBoxGeometry(.498,.027,.284,2,.010),c,[0,s*.073,0]);g.add(o);
  }
  const o=m.malha(new RoundedBoxGeometry(.027,.150,.277,2,.011),c,[-.237,0,0]);g.add(o);
  for(let i=0;i<5;i++)g.add(m.galho("#ac875e",[[-.214,-.048+i*.022,.135,.002],[-.044,-.044+i*.022,.136,.002],[.211,-.046+i*.022,.134,.002]],3));
}
export function leaoLombadas(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:leao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.572,-.142]),m=bancadaMob(c),head=junta(c,"cabeca",[0,.61,.213]),mh=bancadaMob(head);
  m.ovo(couro,[0,.572,-.142],[.327,.303,.509],-.02);
  m.ovo("#8c624e",[0,.610,.213],[.311,.350,.341],-.32);
  mh.ovo("#704a3c",[0,.664,.331],[.328,.366,.221],-.26);
  mh.ovo("#805a47",[0,.771,.420],[.247,.255,.225],-.06);
  mh.ovo("#a77d60",[0,.679,.580],[.176,.146,.157],.17);
  mh.ovo("#4f3430",[0,.730,.707],[.092,.047,.035]);
  mh.galho("#543631",[[-.144,.653,.672,.011],[0,.625,.720,.011],[.141,.653,.679,.011]],6);
  for(const s of [-1,1]){
    mh.ovo(couro,[s*.171,.916,.308],[.083,.096,.065]);
    mh.ovo("#976958",[s*.175,.929,.343],[.052,.064,.036]);
    mh.ovo("#614131",[s*.113,.806,.581],[.063,.054,.036]);mh.olho(s*.116,.821,.609,.034,"#f7b75e");
    mh.galho(raiz,[[s*.055,.846,.602,.022],[s*.108,.864,.586,.028],[s*.179,.827,.549,.017]],7);
    for(let i=0;i<6;i++){
      const u=i/5,y=.928-u*.501,x=s*(.175+.134*Math.sin(Math.PI*u));
      const mj=bancadaMob(junta(head,"juba:"+s+":"+i,[x*.82,y+.041,.34]));mj.galho(i%2?"#a37951":couro,[[x*.82,y+.041,.34,.047],[x,y,.415,.051],[x+s*.067,y-.051,.334,.050],[x+s*.041,y-.107,.251,.013]],9);
      mj.galho(dourado,[[x,y+.015,.453,.008],[x+s*.041,y-.015,.429,.008],[x+s*.065,y-.052,.372,.006]],5);
      mj.galho(i%2?"#906244":"#6c4137",[[x*.86,y+.01,.307,.034],[x+s*.061,y-.045,.304,.027],[x+s*.102,y-.126,.221,.004]],7);
    }
    for(const z of [-.457,.274]){
      const p=z>0;
      const k=p?"d":"t",ra:P=[s*.211,.576,z],rb:P=[s*.252,.370,z-(p?.008:.081)],a=junta(c,"coxa:"+s+":"+k,ra),b=junta(a,"joelho:"+s+":"+k,rb),mp=bancadaMob(junta(b,"pe:"+s+":"+k,[s*.268,.079,z+.088]));
      bancadaMob(a).galho(couro,[[...ra,.112],[...rb,.095]],10);const mm=bancadaMob(b);mm.ovo(couro,rb,[.097,.1,.097]);mm.galho(couro,[[...rb,.095],[s*.254,.174,z-(p?.029:.064),.066],[s*.268,.079,z+.088,.056]],10);
      mp.ovo("#96715b",[s*.265,.065,z+.116],[.089,.063,.116],-.06);
      for(const j of [-1,0,1])mp.galho(dourado,[[s*.266+j*.044,.060,z+.169,.015],[s*.270+j*.045,.022,z+.199,.007]],5);
    }
  }
  m.ovo("#73493b",[0,.708,-.213],[.252,.145,.204],-.13);
  for(let i=0;i<4;i++)tomo(m,[.042-i*.025,.822+i*.145,-.241+.028*i],.13*Math.sin(1.4*i),["#673b32","#566158","#824c40","#71516c"][i]);
  for(const s of [-1,1])m.galho("#b09169",[[s*.244,.632,-.236,.025],[s*.211,.865,-.294,.026],[s*.195,1.27,-.281,.019],[s*.166,1.344,-.213,.019]],7);
  const mt=bancadaMob(junta(c,"cauda",[0,.586,-.542]));mt.galho(raiz,[[0,.586,-.542,.055],[.115,.596,-.681,.045],[.222,.750,-.734,.037],[.253,.884,-.686,.026],[.197,.933,-.622,.018]],9);
  mt.ovo(couro,[.178,.94,-.601],[.057,.079,.054],-.21);
}
