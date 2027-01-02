import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const casca="#514957", tinta="#342a41", bronze="#b49360";

function corpo(m:BancadaMob){
  const geo=new T.SphereGeometry(1,38,24),p=geo.getAttribute("position"),rgb:number[]=[];
  const base=new T.Color("#755e7c"), ventre=new T.Color("#c4a374"), mancha=new T.Color("#383041"), pele=new T.Color("#983e50");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    const face=T.MathUtils.smoothstep(z,-.3,.85), volume=1+.035*Math.sin(x*15+z*12)*Math.cos(y*14-z*9);
    const bochecha=1+.22*face*Math.exp(-((y+.03)**2)*7);
    const altura=.249+y*(.221+.080*(1-face))+.036*face;
    p.setXYZ(i,x*.359*volume*bochecha,Math.max(.025,altura),z*.468*volume+.05);
    const granular=.5+.5*Math.sin(x*41+z*23)*Math.sin(z*27-y*37);
    const acumula=Math.max(0,Math.sin(x*18+z*13+Math.cos(y*12)))*Math.max(0,Math.cos(z*16-y*13));
    const cor=base.clone().lerp(ventre,T.MathUtils.clamp(-y*1.3,0,.94)).lerp(mancha,acumula*(.26+.41*Math.max(0,y))).lerp(pele,granular*.14*Math.max(0,y)).multiplyScalar(.91+granular*.16);
    rgb.push(cor.r,cor.g,cor.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  m.malha(geo,"#f3e5d9").material.roughness=.64;
}

export function sapoMataBorrao(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:sapo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.249,.05]),m=bancadaMob(c);
  corpo(m);const pele=m.ovo("#a98672",[0,.152,.386],[.225,.108,.155]);pele.name="biblioteca:sapo:garganta";
 const lingueta=junta(c,"lingua",[0,.193,.480]),ml=bancadaMob(lingueta);
 ml.galho("#755060",[[0,.193,.480,.025],[0,.189,.70,.028],[0,.19,.94,.024],[0,.208,1.05,.014]],9);ml.ovo("#815766",[0,.205,1.03],[.055,.027,.067]);lingueta.parent!.scale.z=.001;lingueta.parent!.visible=false;
  m.galho("#4e3647",[[-.306,.254,.322,.009],[-.244,.213,.405,.010],[-.127,.197,.467,.010],[0,.196,.487,.010],[.13,.205,.463,.009],[.265,.23,.391,.009],[.314,.265,.326,.008]],7);
  m.galho("#ab826c",[[-.239,.207,.412,.009],[-.1,.182,.473,.011],[.08,.184,.475,.010],[.217,.204,.427,.009]],5);
  for(const s of [-1,1]){
    const cx=s*.215;
    m.ovo("#695475",[cx,.389,.315],[.124,.131,.124],-.09);
    m.galho(casca,[[cx+s*.098,.411,.38,.023],[cx+s*.046,.486,.394,.023],[cx-s*.039,.491,.392,.021],[cx-s*.087,.429,.381,.017]],7);
    m.ovo("#342333",[cx,.432,.416],[.074,.062,.032]);
    m.ovo("#c3a665",[cx,.433,.438],[.060,.044,.020]);
    m.ovo("#2d202d",[cx,.435,.453],[.051,.011,.009],0);
    m.ovo("#fff1bc",[cx-s*.018,.448,.449],[.012,.007,.005]);
    m.ovo(tinta,[s*.089,.289,.506],[.013,.009,.008]);
    const a=junta(c,"coxa:"+s,[s*.304,.216,-.213]),b=junta(a,"joelho:"+s,[s*.452,.120,-.238]),f=junta(c,"braco:"+s,[s*.259,.289,.206]),ma=bancadaMob(a),mb=bancadaMob(b),mf=bancadaMob(f);
    ma.ovo("#5d4b65",[s*.304,.216,-.213],[.175,.177,.209],.35);
    ma.galho("#695373",[[s*.355,.225,-.286,.074],[s*.452,.120,-.238,.067]],10);mb.galho("#695373",[[s*.452,.120,-.238,.067],[s*.376,.059,-.032,.043],[s*.397,.026,.085,.022]],10);
    mf.galho("#776078",[[s*.259,.289,.206,.065],[s*.298,.157,.250,.052],[s*.245,.052,.307,.034],[s*.287,.033,.368,.022]],9);
    for(let k=0;k<4;k++)for(const [x,z] of [[.287,.368],[.397,.085]]){
      const v=k-1.5,ax=s*(x+v*.054),az=z+.107-.015*v*v,pe=x===.287?mf:mb;
      pe.galho("#b28d7f",[[s*x,.032,z,.016],[ax-s*v*.014,.017,az-.044,.013],[ax,.010,az,.008]],6);
      pe.ovo("#927374",[ax,.010,az],[.016,.010,.020]);
    }
  }

  for(const offset of [-.16,-.036])m.galho("#524133",[[-.332,.30,offset,.021],[-.255,.419,offset,.020],[0,.52,offset,.020],[.248,.414,offset,.019],[.330,.295,offset,.019]],8);
  for(let i=0;i<9;i++){
    const x=(i-4)*.044,k=x*1.6;
    m.galho(i%3===0?"#7a5461":"#b18d78",[[x,.514-k*k*.09,-.215,.021],[x,.538-k*k*.1,-.133,.025],[x,.517-k*k*.1,-.005,.022]],7);
  }
  for(const s of [-1,1]){
    m.galho("#524039",[[s*.194,.483,-.241,.030],[s*.193,.518,-.186,.025],[s*.186,.526,-.075,.024],[s*.174,.483,.023,.021]],8);
    m.ovo(bronze,[s*.192,.545,-.170],[.021,.010,.022]);
    m.ovo(bronze,[s*.184,.548,-.082],[.021,.010,.022]);
  }
  m.galho("#664a44",[[-.176,.502,-.224,.024],[0,.535,-.230,.026],[.188,.501,-.223,.023]],8);
  m.galho("#664a44",[[-.177,.500,.013,.024],[0,.532,.018,.026],[.174,.500,.015,.023]],8);
}
