import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const casca="#5e4659", madeira="#805a56", aro="#d5a89a", couro="#a96f8b";
function tambor(m:BancadaMob){
  const g=new T.LatheGeometry([new T.Vector2(.10,.001),new T.Vector2(.167,.071),new T.Vector2(.214,.191),new T.Vector2(.241,.284),new T.Vector2(.224,.322)],30);
  m.malha(g,madeira,[0,.340,.266]).rotation.x=.36;
  const o=m.malha(new T.CylinderGeometry(.234,.226,.026,36), "#e2b7a5",[0,.645,.376]);o.rotation.x=.36;o.name="esporos:tambor:pele";
  for(const [r,y,z] of [[.229,.641,.373],[.18,.465,.311]]){
    const a=m.malha(new T.TorusGeometry(r,.018,7,32),aro,[0,y,z]);a.rotation.x=-Math.PI/2+.36;
  }
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=a+.13*(i%2?1:-1),c=a+.104;
    m.galho(i%2?"#d1aa9d":"#b98289",[[.229*Math.cos(a),.643-.079*Math.sin(a),.376+.210*Math.sin(a),.011],[.204*Math.cos(b),.55-.079*Math.sin(b),.350+.187*Math.sin(b),.010],[.177*Math.cos(c),.465-.065*Math.sin(c),.307+.163*Math.sin(c),.011]],6);
  }
}
export function tamborMicelio(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:tambor:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.441,-.070]),m=bancadaMob(c),head=junta(c,"cabeca",[0,.739,-.037]),mh=bancadaMob(head);
  const cauda=bancadaMob(junta(c,"cauda",[.004,.363,-.247])).galho(casca,[[.004,.363,-.247,.085],[-.122,.172,-.321,.073],[-.249,.089,-.334,.056],[-.368,.065,-.223,.039],[-.390,.056,-.065,.014]],10);cauda.material.roughness=.9;
  m.ovo(casca,[0,.441,-.070],[.235,.304,.198],-.26);
  m.ovo("#93717c",[0,.461,.024],[.200,.212,.160],-.25);
  mh.ovo(casca,[0,.739,-.037],[.164,.159,.163]);
  mh.ovo("#9c788a",[0,.690,.065],[.134,.089,.141]);
  mh.ovo("#382836",[0,.716,.197],[.051,.034,.023]);
  tambor(m);
  for(const s of [-1,1]){
    mh.ovo(couro,[s*.127,.822,-.031],[.067,.073,.044]);
    mh.ovo("#e0a3b7",[s*.140,.827,.002],[.037,.042,.022]);
    mh.olho(s*.110,.758,.104,.028,"#fbd79f");
    const punho=s>0?.728:.681;
    const a=junta(c,"braco:"+s,[s*.150,.582,-.016]),b=junta(a,"cotovelo:"+s,[s*.218,.502,.142]),ma=bancadaMob(a),mb=bancadaMob(b);ma.galho(casca,[[s*.150,.582,-.016,.068],[s*.218,.502,.142,.062]],9);mb.ovo(casca,[s*.218,.502,.142],[.063,.063,.063]);mb.galho(casca,[[s*.218,.502,.142,.062],[s*.271,.568,.273,.048],[s*.238,punho,.381,.035]],9);
    mb.ovo("#927682",[s*.233,punho,.389],[.046,.043,.040]);
    const y=.707+(s>0?.118:0);
    mb.galho("#694e4a",[[s*.241,punho-.048,.395,.019],[s*.195,y,.432,.018],[s*.125,y+.030,.469,.017]],7);
    mb.ovo("#b48294",[s*.119,y+.040,.472],[.044,.043,.045]).name="esporos:tambor:maceta:"+s;
    const ml=bancadaMob(junta(c,"perna:"+s,[s*.136,.305,-.075]));ml.galho(casca,[[s*.136,.305,-.075,.088],[s*.154,.164,-.123,.072],[s*.139,.060,-.025,.052],[s*.161,.043,.066,.030]],9);
    for(let j=-1;j<=1;j++)ml.galho(aro,[[s*.159+j*.027,.036,.058,.015],[s*.166+j*.027,.013,.126,.006]],5);
    m.galho(aro,[[s*.078,.562,.096,.012],[s*.132,.605,.046,.012],[s*.189,.629,-.032,.011],[s*.160,.657,-.104,.009]],6);
  }
  for(let j=0;j<3;j++){
    const x=-.057+j*.053,z=-.077+.033*j,y=.866+.024*Math.sin(j*4);
    mh.galho("#ac8896",[[x,.844,z,.019],[x-.009,y+.032,z,.012]],6);
    mh.ovo(couro,[x-.009,y+.036,z],[.058,.026,.052]);
  }
}
