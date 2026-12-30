import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function guardiaoDaPrensa(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:prensa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const corpo=artic(g,"corpo",[0,.852,.002]),m=bancadaMob(corpo),mf=bancadaMob(artic(corpo,"fuso",[0,1.34,0]));

  const madeira="#6d4b39", escuro="#403141", marfim="#b4986c", cobre="#94754e", verde="#718265";
  const bloco=(x:number,y:number,z:number,a:number,b:number,c:number,cor:string)=>m.malha(new T.BoxGeometry(a,b,c),cor,[x,y,z]);
  m.malha(new T.CylinderGeometry(.493,.53,.143,20),escuro,[0,.54,0]);
  m.malha(new T.CylinderGeometry(.45,.443,.493,24),"#56384c",[0,.852,.002]);
  m.malha(new T.CylinderGeometry(.484,.466,.062,20),marfim,[0,1.114,0]);
  for(let i=0;i<17;i++) {
    const a=i*2*Math.PI/17,r=.435,x=r*Math.cos(a),z=r*Math.sin(a);
    const regua=bloco(x,.856+i%3*.012,z,.146,.55,.062,i%3===0?cobre:madeira);
    regua.rotation.y=-a+Math.PI/2;
    for(let j=0;j<2;j++){
      const b=a+.034+j*.082;
      m.galho(escuro,[[.468*Math.cos(b),.629,.468*Math.sin(b),.006],[.467*Math.cos(b-.02),.835,.467*Math.sin(b-.02),.007],[.471*Math.cos(b+.012),1.09,.471*Math.sin(b+.012),.005]],5);
    }
  }
  for(const y of [.673,1.016]){
    const aro=m.malha(new T.TorusGeometry(.467,.026,8,37),cobre,[0,y,0]);aro.rotation.x=Math.PI/2;
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      m.ovo(escuro,[Math.cos(a)*.492,y,Math.sin(a)*.492],[.023,.025,.023]);
    }
  }
  mf.malha(new T.CylinderGeometry(.10,.11,.44,14),escuro,[0,1.34,0]);
  const espiral:[number,number,number,number][]=[];
  for(let i=0;i<=24;i++){
    const q=i/24,a=q*Math.PI*7.5;espiral.push([Math.cos(a)*.108,1.155+q*.38,Math.sin(a)*.108,.017]);
  }
  mf.galho(cobre,espiral,7);
  const c=mf.malha(new T.TorusGeometry(.238,.028,10,29),marfim,[0,1.557,.017]);c.rotation.x=.79;
  c.updateMatrix();
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5,x=Math.cos(a)*.239,y=Math.sin(a)*.239;
    const b=new T.Vector3(x,y,0).applyMatrix4(c.matrix);
    mf.galho(cobre,[[0,1.557,.017,.022],[b.x,b.y,b.z,.021]],8);
    mf.ovo(verde,[b.x,b.y,b.z],[.036,.036,.036]);
  }
  mf.ovo(escuro,[0,1.55,.016],[.072,.065,.073]);
  for(const s of [-1,1]){
    const u=artic(corpo,"coxa:"+s,[s*.263,.582,-.11]),mu=bancadaMob(u),ml=bancadaMob(artic(u,"joelho:"+s,[s*.326,.306,-.052]));mu.galho(verde,[[s*.263,.582,-.11,.108],[s*.326,.306,-.052,.101]],10);ml.galho(verde,[[s*.326,.306,-.052,.101],[s*.341,.122,.044,.08]],10);mu.ovo(verde,[s*.326,.306,-.052],[.101,.101,.101]);
    ml.rocha("#888774",[s*.346,.148,.149],[.163,.141,.252],s*.14);
    ml.ovo(escuro,[s*.356,.057,.261],[.114,.057,.175]);
    const x=s*(s===1?.853:.773), y=s===1?.507:.651;
    const br=artic(corpo,"braco:"+s,[s*.411,.997,0]),ma=bancadaMob(br),me=bancadaMob(artic(br,"cotovelo:"+s,[s*.608,.846,.013]));ma.galho(madeira,[[s*.411,.997,0,.142],[s*.608,.846,.013,.104]],10);me.galho(madeira,[[s*.608,.846,.013,.104],[x,y,.133,.119],[x+s*.08,y-.058,.311,.094]],10);ma.ovo(madeira,[s*.608,.846,.013],[.105,.105,.105]);
    me.rocha(verde,[x+s*.101,y-.044,.359],[.154,.112,.191],s*.22);
    const luva=me.malha(new T.TorusGeometry(.113,.019,8,18),cobre,[x+s*.048,y-.047,.229]);luva.rotation.set(.26,-.3*s,-s*.12);
  }
  const placa=bloco(0,.864,.467,.353,.243,.085,escuro);placa.rotation.x=-.075;
  m.ovo(cobre,[0,.868,.514],[.155,.104,.029]);
  for(const s of [-1,1])m.olho(s*.062,.889,.542,.034,"#e3be81");
  m.galho(escuro,[[-.065,.826,.539,.016],[0,.813,.546,.019],[.062,.827,.539,.016]],7);
  for(let i=0;i<9;i++){
    const a=i*.77,x=Math.sin(a)*.33,z=Math.cos(a)*.33;
    m.ovo(i%3?"#926b80":"#ad7f8c",[x,1.148+.018*Math.cos(i),z],[.072,.047,.071]);
  }
  m.folha("#82935d",[-.264,1.108,.20],[-.365,1.223,.227],[-.50,1.265,.298],.052,marfim);
}
