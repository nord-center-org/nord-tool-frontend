import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const ferro="#596171",crina="#363c51",bronze="#a47c57",azul="#b6d3e6";
function tronco(m:BancadaMob){
  const g=new T.SphereGeometry(1,34,22),p=g.getAttribute("position");
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ombro=Math.exp(-((z-.39)**2)*8);
    p.setXYZ(i,x*(.21+.052*ombro),.744+y*(.235+.066*ombro)+.027*z,z*.522-.055);}
  g.computeVertexNormals();m.malha(g,ferro);
}
export function corcelPararraios(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:corcel:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.744,-.055]),m=bancadaMob(c),n=junta(c,"pescoco",[0,.741,.229]),mn=bancadaMob(n),h=junta(n,"cabeca",[0,1.277,.419]),mh=bancadaMob(h);
 const mt=bancadaMob(junta(c,"cauda",[0,.780,-.526]));

  tronco(m);
  mn.galho(ferro,[[0,.741,.229,.144],[.013,.953,.333,.131],[.009,1.142,.400,.103],[0,1.277,.419,.071]],12);
  mh.ovo(ferro,[0,1.277,.465],[.111,.134,.160],.33);
  mh.ovo("#78818f",[0,1.194,.561],[.107,.079,.158],.39);
  mh.ovo(crina,[0,1.164,.685],[.098,.055,.067],.15);
  const a=mh.malha(new T.TorusGeometry(.121,.016,6,22),bronze,[0,1.193,.567]);a.rotation.x=.55;
  for(let j=0;j<8;j++){
    const u=j/7,z=.394-u*.470,y=1.341-u*.388;
    bancadaMob(junta(n,"crina:"+j,[.010,y,z])).galho(j%2?crina:"#525a6c",[[.010,y,z,.028],[-.033,y+.040,z-.068,.028],[-.076,y-.055,z-.198,.006]],6);
  }
  for(const s of [-1,1]){
    mh.folha(crina,[s*.056,1.352,.434],[s*.090,1.468,.393],[s*.133,1.513,.365],.037,"#7b7c87");
    mh.olho(s*.086,1.297,.549,.027,azul);
    for(const z of [-.369,.258]){
      const f=z>0,y=f?.446:.390;
      const k=s+":"+z,kz=z-(f?.018:.089),j=junta(c,"coxa:"+k,[s*.130,.763,z]),q=bancadaMob(j),l=bancadaMob(junta(j,"canela:"+k,[s*.173,y,kz]));
 q.galho(ferro,[[s*.130,.763,z,.094],[s*.160,y+.11,kz,.071],[s*.173,y,kz,.056]],9);q.ovo(ferro,[s*.173,y,kz],[.056,.06,.056]);
 l.galho(ferro,[[s*.173,y,kz,.056],[s*.181,.239,z-(f?.032:.107),.035],[s*.187,.079,z+.017,.031]],9);
      l.ovo(crina,[s*.188,.042,z+.063],[.055,.041,.076],-.06);
      const an=l.malha(new T.TorusGeometry(.039,.012,6,16),bronze,[s*.186,.142,z+.004]);an.rotation.x=Math.PI/2;
    }
    mn.galho(bronze,[[s*.088,1.198,.544,.018],[s*.140,1.071,.445,.020],[s*.198,.950,.247,.019],[s*.246,.836,.127,.015]],7);
    m.galho("#876e58",[[s*.246,.836,.127,.017],[s*.242,.862,-.004,.017],[s*.206,.907,-.152,.017],[s*.094,.975,-.230,.015]],7);
    m.galho("#737482",[[s*.054,.928,-.293,.019],[s*.208,.895,-.270,.024],[s*.241,.759,-.250,.017]],7);
  }
  mt.galho(crina,[[0,.780,-.526,.075],[.077,.706,-.662,.055],[.112,.521,-.716,.036],[.179,.270,-.699,.011]],10);
  m.malha(new T.CylinderGeometry(.096,.124,.090,14),crina,[0,.982,-.234]);
  m.galho(bronze,[[0,1.010,-.234,.049],[0,1.147,-.228,.032],[.010,1.305,-.240,.024],[.016,1.468,-.248,.012]],9);
  for(let i=0;i<4;i++){const c=m.malha(new T.TorusGeometry(.064-i*.009,.012,6,18),i%2?bronze:azul,[.008,1.054+i*.086,-.234]);c.rotation.x=Math.PI/2;}
  m.gema("#9dc7e3",[.016,1.487,-.248],[.033,.055,.035]);
}
