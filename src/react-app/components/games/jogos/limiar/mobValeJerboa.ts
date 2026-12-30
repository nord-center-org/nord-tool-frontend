import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
export function jerboaDoLeitoSeco(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:jerboa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,.43,-.09]),m=bancadaMob(c);const h=artic(c,"cabeca",[.012,.66,.02]),hm=bancadaMob(h);
  const areia="#ae865f", ventre="#d3bb92", dorso="#84624e", osso="#c4ad8b", olho="#3d2c39";
  m.ovo(areia,[0,.472,-.093],[.229,.29,.258],-.26);
  m.ovo(ventre,[0,.462,.044],[.199,.233,.177],-.36);
  hm.ovo(areia,[.012,.774,.056],[.201,.193,.208],-.24);
  hm.ovo(ventre,[.023,.702,.194],[.135,.082,.135]);
  hm.ovo(dorso,[.023,.718,.311],[.053,.029,.034]);
  for(const s of [-1,1]){
    const e=bancadaMob(artic(h,"orelha:"+s,[.012+s*.12,.86,.03]));const ear=e.ovo(areia,[.012+s*.131,.984,.033],[.081,.208,.049],-.39);ear.rotation.z=-s*.19;
    const dentro=e.ovo("#b88473",[.012+s*.132,.986,.081],[.046,.158,.024],-.39);dentro.rotation.z=-s*.19;
    hm.ovo(olho,[s*.146,.807,.169],[.053,.063,.041]);
    hm.ovo("#b0926a",[s*.163,.815,.201],[.022,.03,.021],0,true);
    hm.ovo(olho,[s*.166,.816,.217],[.011,.018,.011]);
    const l=artic(c,"coxa:"+s,[s*.15,.33,-.09]),lm=bancadaMob(l);const coxa=lm.ovo(areia,[s*.155,.266,-.09],[.131,.169,.186],.34);coxa.rotation.z=-s*.333;
    const f=bancadaMob(artic(l,"canela:"+s,[s*.21,.167,-.217]));f.galho(dorso,[[s*.18,.288,-.104,.082],[s*.21,.167,-.217,.060],[s*.238,.058,-.062,.041],[s*.23,.034,.124,.025]],10);
    f.ovo(areia,[s*.238,.048,.051],[.056,.048,.137],-.09);
    for(let k=-1;k<=1;k++)f.galho(ventre,[[s*.236+k*.027,.044,.097,.018],[s*.235+k*.028,.022,.165,.014],[s*.235+k*.035,.012,.207-Math.abs(k)*.01,.009]],7);
    const a=bancadaMob(artic(c,"braco:"+s,[s*.142,.563,.083]));a.galho(areia,[[s*.142,.563,.083,.056],[s*.181,.437,.169,.039],[s*.128,.403,.267,.030]],8);
    a.ovo(ventre,[s*.119,.409,.277],[.045,.036,.046]);
    m.galho(dorso,[[s*.054,.676,-.162,.023],[s*.167,.636,-.172,.021],[s*.198,.547,-.138,.022],[s*.157,.503,-.067,.014]],7);
    for(let k=0;k<3;k++){
      const y=.591-k*.062,z=-.202-k*.018;
      m.galho(k%2?"#a3876a":osso,[[s*.083,y+.065,z-.036,.028],[s*.164,y+.035,z,.034],[s*.216,y-.041,z+.034,.018]],8);
    }
    for(let k=0;k<3;k++)hm.galho(ventre,[[s*.052,.714-k*.017,.308,.006],[s*.126,.713-k*.02,.32,.005],[s*.169,.732-k*.028,.334,.002]],5);
  }
  const tail=bancadaMob(artic(c,"cauda",[0,.353,-.268]));tail.galho(dorso,[[0,.353,-.268,.049],[-.104,.213,-.458,.049],[-.235,.117,-.697,.031],[-.415,.139,-.868,.020],[-.605,.23,-.824,.024]],11);
  tail.ovo(osso,[-.623,.239,-.817],[.097,.046,.068],.25);
  m.folha(osso,[-.05,.721,-.157],[.02,.688,-.205],[.073,.485,-.285],.084,dorso);
  const pedra=new T.IcosahedronGeometry(1,1);
  for(let k=0;k<5;k++){
    const p=m.malha(pedra,k%2?ventre:osso,[.068+.035*Math.sin(k*1.5),.625-k*.04,-.214-k*.014]);p.scale.set(.039,.023,.021);
  }
}
