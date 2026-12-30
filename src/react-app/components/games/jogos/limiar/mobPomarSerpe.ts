import * as T from "three";
import { bancadaMob,type BancadaMob } from "./malhasBestiario.ts";

export function serpeDoAqueduto(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:serpe:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const body=artic(g0,"corpo",[0,0,0]),m=bancadaMob(body),h=artic(body,"cabeca",[0,1.505,.665]),mh=bancadaMob(h),mt=bancadaMob(artic(body,"folha",[-.429,.26,-.62]));

  type V=[number,number,number];
  const musgo="#74926b", calcario="#9d9a77", seixo="#687a75", agua="#497f8c", espuma="#a9c9ba";
  const no=[
    [-.93,.11,-.45,.040],[-.62,.106,-.60,.085],[-.23,.13,-.66,.135],[.30,.161,-.50,.159],
    [.61,.17,-.21,.18],[.557,.202,.225,.208],[.265,.25,.352,.197],[-.20,.42,.305,.167],
    [-.405,.72,.166,.146],[-.404,1.085,.185,.13],[-.285,1.42,.30,.133],[-.126,1.548,.516,.151],[0,1.505,.665,.145],
  ];
  const c=new T.CatmullRomCurve3(no.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const n=48,f=c.computeFrenetFrames(n,false);
  function amostra(i:number, a:number, extra=0):V{
    const u=i/n, nr=Math.min(u*(no.length-1),no.length-1);
    const r=T.MathUtils.lerp(no[Math.floor(nr)][3],no[Math.ceil(nr)][3],nr%1)+extra;
    const v=c.getPointAt(u).addScaledVector(f.normals[i],Math.cos(a)*r).addScaledVector(f.binormals[i],Math.sin(a)*r*.85);
    return [v.x,v.y,v.z];
  }
  const p:number[]=[],rgb:number[]=[],idx:number[]=[],w=16;
  const azul=new T.Color(agua),pedra=new T.Color(seixo),verde=new T.Color(musgo);
  for(let i=0;i<=n;i++)for(let j=0;j<=w;j++){
    const a=j*2*Math.PI/w,s=amostra(i,a);
    const cor=pedra.clone().lerp(azul,.47+.38*Math.cos(a+.85)).lerp(verde,.31*Math.max(0,Math.sin(i*.48+a*3)));
    p.push(...s);rgb.push(cor.r,cor.g,cor.b);
    if(i<n&&j<w){const k=i*(w+1)+j;idx.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
  const corpo=m.malha(g,"#fff");corpo.name="pomar:serpe:malha";corpo.material.vertexColors=true;corpo.material.side=T.DoubleSide;corpo.material.roughness=.52;
  const aduela=new T.Shape();aduela.moveTo(-.65,-.43);aduela.lineTo(.65,-.43);aduela.lineTo(.83,.53);aduela.lineTo(-.83,.53);aduela.closePath();
  const aduelaGeo=new T.ExtrudeGeometry(aduela,{depth:1.26,bevelEnabled:true,bevelSize:.18,bevelThickness:.12,bevelSegments:1,steps:1});aduelaGeo.translate(0,0,-.63);
  function pedraCurva(banca:BancadaMob,s:number[],cor:string,largura:number,altura:number){
    const geom=aduelaGeo;
    const b=banca.malha(geom,cor,[s[0],s[1],s[2]]);b.scale.set(largura,altura,largura*.74);return b;
  }
  for(let i=13;i<46;i+=3) {
    const nrm=f.normals[i], bin=f.binormals[i];
    const a=Math.atan2(bin.y,nrm.y);
    const p=amostra(i,a,.012);
    const base=c.getPointAt(i/n);const mp=bancadaMob(artic(body,"aduela:"+i,[base.x,base.y,base.z]));const v=pedraCurva(mp,p,i%2?calcario:musgo,.116,.078);
    v.rotation.y=Math.atan2(c.getTangentAt(i/n).x,c.getTangentAt(i/n).z);v.rotation.z=(i%3-1)*.12;
    const q=amostra(i,a+.69,.016), r=amostra(i,a-.64,.015);
    pedraCurva(mp,q,seixo,.074,.057);pedraCurva(mp,r,calcario,.070,.056);
  }
  mh.ovo(agua,[-.023,1.527,.658],[.214,.123,.205],.18);
  mh.ovo(seixo,[.002,1.446,.684],[.165,.074,.157],-.06);
  mh.ovo(calcario,[.018,1.528,.790],[.152,.071,.105],.16);
  for(const s of [-1,1]){
    mh.olho(s*.139-.016,1.570,.739,.043,"#c0e3bb");
    mh.galho(calcario,[[s*.103,1.582,.698,.052],[s*.189-.018,1.640,.596,.049],[s*.221-.020,1.707,.499,.034],[s*.221-.051,1.732,.405,.012]],9);
    bancadaMob(artic(h,"espuma:"+s,[s*.136,1.513,.768])).galho(espuma,[[s*.136,1.513,.768,.018],[s*.26,1.465,.748,.013],[s*.337,1.432,.674,.010],[s*.365,1.44,.536,.005]],7);
    mh.folha(musgo,[s*.101,1.60,.591],[s*.177,1.696,.557],[s*.196,1.784,.485],.046,"#a9a971");
  }
  mt.galho(musgo,[[-.468,.211,-.59,.029],[-.42,.303,-.64,.024],[-.373,.375,-.627,.013]],8);
  mt.folha(musgo,[-.429,.26,-.62],[-.327,.28,-.68],[-.242,.347,-.774],.044,"#b7b582");
}
