import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const bronze="#bc9559",noz="#5a382f", vinco="#35231e", corda="#a08667";
const arco=(r:number,w:number)=>new T.TorusGeometry(r,w,6,17,Math.PI);
function casco(m:BancadaMob){
  const g=new T.SphereGeometry(1,30,18),p=g.getAttribute("position"),cores:number[]=[];
  const clara=new T.Color("#975f45"),preta=new T.Color("#3b272b");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=1+.045*Math.sin(z*11+x*17)*Math.cos(y*17-z*10);
    p.setXYZ(i,x*.477*l,.36+y*(y<0?.144:.245),z*.375*l);
    const t=clara.clone().lerp(preta,.35+.19*Math.sin(z*14+x*12)+.15*Math.sin(x*28-z*27)*Math.cos(y*8)).multiplyScalar(.97+y*.13);
    cores.push(t.r,t.g,t.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(cores,3));g.computeVertexNormals();m.malha(g,"#f4e6d7");
}
export function caranguejoFichario(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:caranguejo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.36,0]),m=bancadaMob(c);
  casco(m);
  m.malha(new RoundedBoxGeometry(.566,.347,.446,3,.041),noz,[0,.589,-.089]);
  for(let i=0;i<3;i++){
    const y=.485+i*.103,w=.523-i*.013,mg=bancadaMob(junta(c,"gaveta:"+i,[0,y,.154]));
    mg.malha(new RoundedBoxGeometry(w-.034,.069,.20,2,.01),"#684632",[i===1?-.023:0,y,.042+(i===1?.05:0)]);const o=mg.malha(new RoundedBoxGeometry(w,.088,.076,2,.009),i===1?"#a7724f":"#8f6046",[i===1?-.023:0,y,.154+(i===1?.05:0)]);o.rotation.z=i===1?.024:0;
    const z=i===1?.249:.198;
    mg.malha(new RoundedBoxGeometry(.148,.053,.009,2,.004),bronze,[.10,y,z]);
    mg.malha(new T.BoxGeometry(.111,.029,.004),"#e4c498",[.10,y+.001,z+.006]);
    const h=mg.malha(arco(.027,.008),bronze,[-.102,y+.006,z+.016]);h.rotation.z=Math.PI;
  }
  for(const s of [-1,1]){
    m.galho(corda,[[s*.205,.747,-.28,.021],[s*.254,.755,.064,.023],[s*.299,.661,.093,.025],[s*.321,.447,.119,.019],[s*.371,.379,.037,.016]],7);
    m.galho(vinco,[[s*.152,.397,.290,.032],[s*.166,.463,.367,.024],[s*.16,.513,.378,.018]],8);
    m.olho(s*.161,.517,.386,.037,"#ffd585");
    for(let i=0;i<3;i++){
      const z=.197-i*.207,x=.462+i*.035;
      const a=junta(c,"pata:"+s+":"+i,[s*.323,.345,z]),b=junta(a,"joelho:"+s+":"+i,[s*(x+.103),.266,z-.083]),ma=bancadaMob(a),mb=bancadaMob(b);
      ma.galho(vinco,[[s*.323,.345,z,.072],[s*x,.223,z-.027,.066],[s*(x+.103),.266,z-.083,.062]],8);
      mb.ovo("#8b624d",[s*(x+.103),.266,z-.083],[.069,.062,.067]);
      mb.galho("#75523d",[[s*(x+.111),.249,z-.073,.055],[s*(x+.200),.108,z-.111,.033],[s*(x+.168),.018,z+.005,.016],[s*(x+.158),.010,z+.029,.004]],8);
    }
    const y=s===1?.589:.391;
    const a=junta(c,"braco:"+s,[s*.334,.341,.209]),b=junta(a,"pinça:"+s,[s*.587,y-.11,.497]),ma=bancadaMob(a),mb=bancadaMob(b);
    ma.galho(vinco,[[s*.334,.341,.209,.084],[s*.461,.338,.359,.082],[s*.587,y-.11,.497,.061]],9);
    mb.ovo("#845c46",[s*.617,y-.065,.536],[.116,.098,.124],.17);
    for(const j of [-1,1]){
      bancadaMob(junta(b,"dedo:"+s+":"+j,[s*(.628+j*.035),y-.03,.592])).galho(j===1?"#aa7754":"#8b5945",[[s*(.628+j*.035),y-.03,.592,.061],[s*(.679+j*.070),y+.065,.677,.055],[s*(.685+j*.057),y+.112,.740,.034],[s*(.691+j*.012),y+.125,.769,.006]],9);
    }
    mb.galho(bronze,[[s*.535,y-.072,.538,.013],[s*.573,y-.14,.559,.012],[s*.662,y-.139,.551,.013],[s*.721,y-.061,.528,.014]],6);
  }
}
