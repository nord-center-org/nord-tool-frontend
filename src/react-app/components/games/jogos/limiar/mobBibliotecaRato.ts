import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob} from "./malhasBestiario.ts";

const pelo="#735d48", couro="#53342c";

export function ratoLacre(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:rato:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.219,-.081]),m=bancadaMob(c),cab=junta(c,"cabeca",[0,.27,.219]),mc=bancadaMob(cab);
  m.ovo(pelo,[0,.219,-.081],[.19,.193,.294],-.07);
  m.ovo("#9f8464",[0,.177,.098],[.163,.142,.197],-.2);
  mc.ovo(pelo,[0,.284,.219],[.132,.123,.138],-.26);
  mc.ovo("#a48c72",[0,.234,.327],[.107,.075,.124],-.32);
  mc.ovo("#3b2725",[0,.245,.438],[.042,.031,.026]);
  for(const s of [-1,1]){
    const orelha=bancadaMob(junta(cab,"orelha:"+s,[s*.099,.369,.157]));const o=orelha.ovo("#80634e",[s*.099,.369,.157],[.062,.079,.027]);o.rotation.z=s*-.31;
    const i=orelha.ovo("#ae7a71",[s*.103,.375,.183],[.046,.056,.010]);i.rotation.z=s*-.31;
    mc.ovo("#2b231c",[s*.092,.304,.312],[.031,.033,.035]);
    mc.ovo("#c19e74",[s*.103,.322,.338],[.010,.009,.007]);
    for(let k=0;k<4;k++)mc.galho("#c9b090",[[s*.061,.224+k*.012,.379,.003],[s*.146,.216+k*.019,.410-k*.016,.002],[s*(.201+k*.015),.203+k*.027,.426-k*.025,.001]],4);
    const traseira=junta(c,"perna:"+s+":t",[s*.128,.16,-.236]),dianteira=junta(c,"perna:"+s+":d",[s*.104,.188,.129]),mt=bancadaMob(traseira),md=bancadaMob(dianteira);
    mt.ovo("#6a5240",[s*.127,.156,-.236],[.105,.132,.133],.07);
    mt.galho(pelo,[[s*.128,.16,-.236,.062],[s*.139,.069,-.262,.043],[s*.152,.029,-.155,.026]],8);
    md.galho(pelo,[[s*.104,.188,.129,.052],[s*.133,.083,.197,.039],[s*.138,.024,.239,.027]],8);
    for(let k=-1;k<=1;k++){
      mt.galho("#ad8d72",[[s*.155+k*.017,.022,-.16,.016],[s*.157+k*.019,.013,-.097-.01*Math.abs(k),.007]],5);
      md.galho("#ad8d72",[[s*.137+k*.015,.019,.237,.013],[s*.137+k*.018,.010,.285-.01*Math.abs(k),.006]],5);
    }
    m.galho(couro,[[s*.115,.199,.124,.017],[s*.177,.255,.053,.021],[s*.158,.337,-.078,.019],[s*.118,.39,-.137,.013]],6);
  }
  const cauda:[[number,number,number,number],...[number,number,number,number][]]=[[0,.167,-.342,.039],[.045,.079,-.426,.031],[.185,.033,-.475,.027],[.32,.026,-.435,.021],[.425,.037,-.322,.016],[.445,.061,-.211,.010],[.430,.072,-.173,.004]];
  m.galho("#9c7865",cauda,10).name="biblioteca:rato:cauda";
  const arco=new T.CatmullRomCurve3(cauda.map(([x,y,z])=>new T.Vector3(x,y,z)));
  for(let i=1;i<19;i++){
    const t=i/20,p=arco.getPointAt(t),r=.035*(1-t)+.006,aro=m.malha(new T.TorusGeometry(r,.0028,4,10),"#805a4c",[p.x,p.y,p.z]);
    aro.name="biblioteca:rato:anel:"+i;aro.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),arco.getTangentAt(t).normalize());
  }
  const carga=new T.Group(),mala=m.malha(new RoundedBoxGeometry(.24,.24,.27,3,.035),couro,[0,0,0]);
  carga.add(mala);
  carga.add(m.malha(new RoundedBoxGeometry(.244,.105,.177,2,.019),"#79483a",[0,.012,.080]));
  for(const s of [-1,1]){
    const moeda=m.malha(new T.CylinderGeometry(.052,.052,.021,11),"#993e30",[s*.127,.026,.02]);moeda.rotation.z=Math.PI/2;carga.add(moeda);
    const carimbo=m.malha(new T.TorusGeometry(.036,.0045,5,15),"#d47353",[s*.140,.026,.02]);carimbo.rotation.y=Math.PI/2;carga.add(carimbo);
    carga.add(m.malha(new T.OctahedronGeometry(.018,0),"#af8750",[s*.143,.024,.02]));
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const p=i*.034-.071;
    carga.add(m.galho("#d2a175",[[s*.114,.059,p,.004],[s*.113,.067,p+.014,.004]],4));
  }
  carga.name="biblioteca:rato:carga";carga.position.set(-.032,.374,-.144);carga.rotation.set(.23,.18,-.16);
  // Move the cohesive assembly under the same model as the other primitives.
  const suporte=m.ovo(couro,[-.025,.306,-.106],[.123,.058,.146]);
  suporte.parent?.add(carga);
}
