import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const casco="#44334d", junta="#705674", linha="#b89ba9";
function manto(m:BancadaMob){
  const geo=new T.SphereGeometry(1,36,24),p=geo.getAttribute("position"),rgb:number[]=[];
  const vin=new T.Color("#522d52"),am=new T.Color("#ca899e"),ec=new T.Color("#634360");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const a=Math.atan2(x,z),v=.980+.033*Math.sin(a*8+y*13)+.017*Math.sin(a*20-z*9);
    p.setXYZ(i,x*v*.362,.482+y*.318+z*.049,z*v*.479-.19);
    const filamento=Math.exp(-((Math.sin(a*6+y*1.35)/.255)**2))*.75*Math.max(0,y+.25);
    const c=vin.clone().lerp(ec,.35+.25*Math.sin(x*13+z*16)**2).lerp(am,filamento);
    rgb.push(c.r,c.g,c.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();m.malha(geo,"#f5dcf4").material.roughness=.55;
}
export function viuvaTramas(g:T.Group){
 const pit=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:viuva:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=pit(g,"corpo",[0,.359,.263]),m=bancadaMob(c),abd=pit(c,"abdomen",[0,.482,-.19]),ma=bancadaMob(abd);
  manto(ma);
  m.ovo(casco,[0,.359,.263],[.230,.163,.256],-.08);
  m.ovo("#5c3d5d",[0,.367,.448],[.162,.118,.130]);
  for(const s of [-1,1]){
    for(let k=0;k<3;k++)m.olho(s*(.047+k*.041),.420-k*.020,.555-k*.017,.025-k*.005,"#e9b593");
    bancadaMob(pit(c,"presa:"+s,[s*.083,.345,.51])).galho("#8f6d7c",[[s*.083,.345,.51,.045],[s*.123,.294,.594,.034],[s*.110,.228,.629,.020],[s*.057,.218,.591,.008]],8);
    for(let j=0;j<4;j++){
      const z=.342-j*.19, x=.427+j*.046,y=.532+.062*Math.sin(j*1.18),pé=.54+j*.064;
      const a=pit(c,"pata:"+s+":"+j,[s*.164,.365,z]),b=pit(a,"joelho:"+s+":"+j,[s*x,y,z-.116]),mp=bancadaMob(a),mj=bancadaMob(b);
      mp.galho(casco,[[s*.164,.365,z,.065],[s*.306,.440,z-.047,.054],[s*x,y,z-.116,.043]],9);
      mj.ovo(junta,[s*x,y,z-.115],[.062,.061,.059]);
      mj.galho(junta,[[s*x,y,z-.112,.048],[s*(x+.099),y*.67,z-.046,.041],[s*(pé+.045),.116,z+.124,.024],[s*pé,.016,z+.18,.011]],8);
      mp.galho(linha,[[s*.244,.405,z-.004,.008],[s*(x-.054),y-.031,z-.096,.010],[s*x,y+.027,z-.117,.007]],4);
    }
    for(let j=0;j<3;j++){
      const z=-.147-j*.113,y=.742+j*.033,x=s*(.264-j*.041);
      const flora=bancadaMob(pit(abd,"folha:"+s+":"+j,[s*(.208-j*.034),.622,z+.006]));flora.galho("#9b7293",[[s*(.208-j*.034),.622,z+.006,.017],[x,y,z,.012],[x+s*.043,y+.033,z-.027,.008]],6);
      flora.folha("#bd8bb1",[x,y,z],[x+s*.049,y+.058,z-.006],[x+s*.099,y+.026,z-.037],.035,"#d0a0b9");
    }
  }
  ma.galho(linha,[[0,.774,-.292,.009],[0,.798,-.180,.012],[0,.780,-.081,.010],[0,.701,.106,.006]],6);
}
