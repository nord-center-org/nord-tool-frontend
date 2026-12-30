import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function arganazDaAvela(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:arganaz:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.33,.024]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.505,.394]),mh=bancadaMob(h),n=artic(c,"avela",[0,.516,-.193]),mn=bancadaMob(n),mt=bancadaMob(artic(c,"cauda",[.012,.21,-.31]));

  const pelo="#8a6750", bege="#c5a37e", casca="#6f402d", oliva="#78865a", ouro="#c19455";
  m.ovo(pelo,[0,.33,.024],[.34,.30,.44]);
  m.ovo(bege,[0,.327,.283],[.244,.211,.259],-.32);
  mh.ovo(pelo,[0,.505,.394],[.243,.231,.235],-.2);
  mh.ovo(bege,[0,.435,.554],[.17,.131,.162],-.22);
  mh.ovo("#61404a",[0,.469,.702],[.072,.043,.058],-.23);
  for(const s of [-1,1]){
    const mo=bancadaMob(artic(h,"orelha:"+s,[s*.181,.63,.324]));const o=mo.ovo(pelo,[s*.181,.688,.324],[.087,.14,.062]);o.rotation.z=-s*.36;
    const i=mo.ovo("#b88780",[s*.181,.697,.371],[.051,.096,.019]);i.rotation.z=-s*.36;
    mh.olho(s*.157,.557,.542,.042,"#aa855c");
    for(let k=0;k<3;k++){
      mh.galho("#bc9e82",[[s*.077,.453,.672-k*.012,.006],[s*.154,.460-k*.022,.703,.005],[s*.228,.473-k*.032,.727-k*.018,.002]],5);
    }
    const mp=bancadaMob(artic(c,"tras:"+s,[s*.221,.19,-.126]));mp.ovo(pelo,[s*.221,.117,-.126],[.133,.118,.19]);
    mp.ovo(bege,[s*.25,.058,.003],[.101,.058,.097]);
    const mf=bancadaMob(artic(c,"frente:"+s,[s*.24,.28,.221]));mf.galho(pelo,[[s*.24,.28,.221,.091],[s*.302,.166,.296,.074],[s*.276,.078,.443,.056]],10);
    mf.ovo(bege,[s*.286,.043,.482],[.075,.043,.09]);
    for(let i=-1;i<=1;i++)mf.ovo("#d7b899",[s*.286+i*.035,.035,.55],[.014,.017,.035]);
    mn.galho(oliva,[[s*.18,.60,-.27,.053],[s*.27,.58,-.051,.048],[s*.27,.53,.139,.041],[s*.186,.43,.223,.031]],8);
  }
  // Avelã nas costas, com anéis de crescimento e uma cúpula de folhas.
  const shell=new T.LatheGeometry([[0,0],[.16,.025],[.238,.073],[.279,.16],[.299,.25],[.282,.34],[.228,.435],[.143,.511],[.048,.565],[0,.58]].map(([x,y])=>new T.Vector2(x,y)),28);
  const nut=mn.malha(shell,casca,[0,.516,-.193]);nut.rotation.x=-.41;
  function p(r:number,h:number,a:number):[number,number,number]{
    return [Math.cos(a)*r,h*Math.cos(.41)+Math.sin(a)*r*Math.sin(.41)+.516,Math.sin(a)*r*Math.cos(.41)-h*Math.sin(.41)-.193];
  }
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5+.1;
    mn.galho(i%2?casca:ouro,[[...p(.167,.033,a),.007],[...p(.267,.151,a+.01),.009],[...p(.294,.265,a+.04),.010],[...p(.239,.407,a+.12),.008],[...p(.142,.512,a+.19),.005]],6);
    bancadaMob(artic(n,"folha:"+i,p(.06,.53,a))).folha(i%2?oliva:"#667249",p(.06,.53,a),p(.21,.49,a+.17),p(.277,.345,a+.27),.045,"#9c995e");
  }
  mn.galho(oliva,[[0,1.025,-.41,.03],[.02,1.132,-.45,.024],[.071,1.173,-.49,.015]],9);
  mt.galho(pelo,[[.012,.21,-.31,.069],[-.163,.14,-.53,.05],[-.29,.164,-.64,.034],[-.415,.245,-.628,.022],[-.424,.30,-.57,.011]],9);
}
