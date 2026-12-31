import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const ferro="#48505b",zinco="#81909b", bronze="#a57e60",fenda="#39404d";
function tubo(m:BancadaMob){
  const z=-.19,x=.034,g=new T.LatheGeometry([new T.Vector2(.060,.003),new T.Vector2(.091,.025),new T.Vector2(.092,.295),new T.Vector2(.104,.310),new T.Vector2(.105,.328),new T.Vector2(.083,.332),new T.Vector2(.079,.303),new T.Vector2(.079,.039),new T.Vector2(.060,.021)],24);
  const o=m.malha(g,"#a9b9c2",[x,.515,z]);Object.assign(o.material,{transparent:true,opacity:.44,roughness:.28,depthWrite:false});
  m.malha(new T.CylinderGeometry(.078,.078,.154,21),"#7097aa",[x,.618,z]).material.roughness=.35;
  for(const y of [.543,.788,.838]){
    const a=m.malha(new T.TorusGeometry(y<.8?.091:.103,.012,6,22),bronze,[x,y,z]);a.rotation.x=Math.PI/2;
  }
  for(let j=0;j<7;j++)m.galho(ferro,[[x-.027,.568+j*.035,z+.097,.004],[x+(j%2?.016:.044),.568+j*.035,z+.097,.004]],4);
  for(const s of [-1,1])m.galho(fenda,[[x+s*.098,.518,z,.027],[x+s*.093,.450,z+.021,.021],[x+s*.168,.378,z+.066,.017]],6);
}
export function griloPluviometro(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:grilo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.302,-.074]),m=bancadaMob(c),h=junta(c,"cabeca",[0,.367,.192]),mh=bancadaMob(h);
 const tuboP=bancadaMob(junta(c,"tubo",[.034,.515,-.19]));

  m.ovo(fenda,[0,.302,-.074],[.172,.171,.340],-.17);
  m.ovo(ferro,[0,.367,.192],[.165,.166,.183],-.09);
  mh.ovo(zinco,[0,.366,.344],[.129,.117,.139],.05);
  tubo(tuboP);
  m.ovo(ferro,[.032,.477,-.184],[.126,.058,.101]);
  for(const s of [-1,1]){
    m.ovo(ferro,[s*.069,.421,-.044],[.106,.069,.299],-.24);
    m.galho(zinco,[[s*.026,.476,.125,.014],[s*.116,.446,-.060,.015],[s*.155,.389,-.233,.009],[s*.024,.320,-.393,.003]],7);
    mh.olho(s*.086,.402,.450,.032,"#b9dfec");
    bancadaMob(junta(h,"antena:"+s,[s*.069,.441,.438])).galho(fenda,[[s*.069,.441,.438,.021],[s*.123,.571,.453,.017],[s*.204,.698,.537,.011],[s*.283,.662,.719,.004]],8);
    const md=bancadaMob(junta(c,"dianteira:"+s,[s*.111,.318,.142]));md.galho(bronze,[[s*.111,.318,.142,.049],[s*.214,.247,.220,.043],[s*.242,.150,.301,.027]],8);
    md.ovo(zinco,[s*.242,.151,.301],[.035,.041,.037]);
    md.galho(ferro,[[s*.241,.149,.301,.029],[s*.248,.067,.336,.021],[s*.269,.017,.362,.012],[s*.295,.011,.382,.004]],8);
    bancadaMob(junta(c,"media:"+s,[s*.123,.272,.006])).galho(ferro,[[s*.123,.272,.006,.039],[s*.229,.177,.071,.032],[s*.245,.052,.127,.020],[s*.268,.015,.17,.007]],8);
    const mt=bancadaMob(junta(c,"traseira:"+s,[s*.120,.277,-.188]));mt.galho(ferro,[[s*.120,.277,-.188,.076],[s*.273,.458,-.346,.061],[s*.328,.346,-.385,.046],[s*.374,.169,-.247,.029],[s*.391,.029,-.097,.015],[s*.437,.011,-.038,.005]],10);
    mt.galho(bronze,[[s*.192,.382,-.267,.015],[s*.271,.467,-.342,.019],[s*.324,.361,-.366,.016]],6);
    for(let i=0;i<3;i++)mt.galho(zinco,[[s*.331,.292-i*.051,-.344+i*.046,.012],[s*.369,.286-i*.053,-.361+i*.049,.004]],5);
  }
}
