import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function realejoDosCamarins(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:realejo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.65,.024]),m=bancadaMob(c),mg=bancadaMob(artic(c,"gema",[0,1.236,.306])),mc=bancadaMob(artic(c,"manivela",[.686,.81,0]));

  const carvalho="#4d2a39", sombra="#21182a", dourado="#bd915b", clave="#e4bf78";
  const moldura=(r:number,l:number,w:number,h:number,d:number)=>{
    const q=new T.Shape();q.moveTo(-w/2,0);q.lineTo(w/2,0);q.lineTo(w/2,h-r);q.quadraticCurveTo(w/2,h,w/2-r,h);
    q.lineTo(-w/2+r,h);q.quadraticCurveTo(-w/2,h,-w/2,h-r);q.closePath();
    const geo=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:true,bevelThickness:l,bevelSize:l,bevelSegments:2,steps:1,curveSegments:9});
    return geo;
  };
  m.malha(moldura(.15,.026,1.35,.99,.61),carvalho,[0,.27,-.30]);
  m.malha(moldura(.135,.021,1.24,.79,.028),dourado,[0,.375,.321]);
  m.malha(moldura(.12,.014,1.12,.70,.023),sombra,[0,.42,.359]);
  m.malha(new T.BoxGeometry(1.41,.115,.69),carvalho,[0,.282,.024]);
  for(const s of [-1,1]) for(const zz of [-.23,.29]){
    const mp=bancadaMob(artic(c,"perna:"+s+":"+zz,[s*.49,.32,zz]));mp.galho(carvalho,[[s*.49,.32,zz,.089],[s*.57,.22,zz,.084],[s*.48,.12,zz+.025,.061],[s*.55,.045,zz+.091,.047]],10);
    mp.ovo(dourado,[s*.55,.037,zz+.091],[.064,.037,.058]);
  }
  for(let i=-4;i<=4;i++){
    const h=.24+.30*(1-Math.abs(i)/5.25),x=i*.108,z=.41;
    const mt=bancadaMob(artic(c,"tubo:"+i,[x,.515,z]));mt.malha(new T.CylinderGeometry(.038,.046,h,11),i%2?clave:dourado,[x,.515+h/2,z]);
    mt.malha(new T.CylinderGeometry(.043,.043,.023,11),carvalho,[x,.48+h,z+.005]);
    mt.malha(new T.BoxGeometry(.039,.025,.017),sombra,[x,.547+h*.32,z+.038]);
  }
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.103;
    const mk=bancadaMob(artic(c,"tecla:"+i,[x,.434,.41]));mk.malha(new T.BoxGeometry(.087,.041,.18),i%3===0?"#b8a390":"#e3d7bb",[x,.434,.49]);
    if(i%3!==1) mk.malha(new T.BoxGeometry(.043,.04,.11),sombra,[x-.026,.469,.458]);
  }
  for(const s of [-1,1]){
    m.galho(dourado,[[s*.53,1.01,.407,.013],[s*.489,1.099,.421,.019],[s*.379,1.12,.427,.015],[s*.376,1.064,.426,.013],[s*.406,1.053,.425,.01]],8);
    m.galho("#96724e",[[s*.61,.585,.34,.027],[s*.62,.633,.425,.023],[s*.58,.748,.457,.019],[s*.625,.833,.525,.015]],8);
    m.ovo(clave,[s*.623,.841,.531],[.027,.043,.025]);
  }
  mg.gema("#b69acb",[0,1.236,.306],[.13,.13,.046]);
  for(const s of [-1,1]) m.ovo(dourado,[s*.215,1.275,-.09],[.093,.025,.075]);
  m.galho(clave,[[-.223,1.275,-.09,.027],[-.217,1.386,-.092,.033],[-.123,1.422,-.096,.036],[.12,1.423,-.099,.036],[.207,1.379,-.094,.033],[.214,1.275,-.09,.027]],11);
  const manivela=mc.malha(new T.TorusGeometry(.156,.017,9,27),dourado,[.686,.81,.0]);manivela.rotation.y=Math.PI/2;
  mc.galho(dourado,[[.65,.81,0,.027],[.74,.81,0,.025],[.78,.911,.01,.021],[.846,.916,.016,.024]],9);
  mc.ovo(carvalho,[.865,.917,.016],[.047,.03,.031]);
}
