import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function mascaraDaVazante(root:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:mascara:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(root,"corpo",[0,1.54,.02]),m=bancadaMob(c);
  type P=[number,number];
  const claro="#d1b18f", fosco="#a48167", breu="#473241", ocre="#d0875f", granada="#8e534d";
  const face:P[]=[[-.53,1.49],[-.55,1.75],[-.31,1.975],[-.12,1.986],[-.043,2.12],[.11,2.014],[.337,1.95],[.485,1.70],[.424,1.407],[.29,1.29],[.244,1.13],[.098,1.035],[.026,.87],[-.124,1.051],[-.267,1.121],[-.284,1.29],[-.421,1.345]];
  function caminho(s:T.Path,p:P[]){
    s.moveTo(...p[0]);for(let i=1;i<p.length;i++)s.lineTo(...p[i]);s.closePath();
  }
  const g=new T.Shape();caminho(g,face);
  const cranio=new T.ExtrudeGeometry(g,{depth:.11,bevelEnabled:true,bevelThickness:.042,bevelSize:.043,bevelSegments:2,steps:1});
  const pos=cranio.getAttribute("position"), cores:number[]=[];
  const luz=new T.Color(claro), erosao=new T.Color(fosco);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i);
    pos.setZ(i,pos.getZ(i)-.125*T.MathUtils.smoothstep(Math.abs(x),.38,.55)-.072*T.MathUtils.smoothstep(y,1.91,2.13));
    const t=Math.max(0,Math.sin(y*37+4*Math.cos(x*9)))*.28 + Math.abs(x)*.14;
    const c=luz.clone().lerp(erosao,t);cores.push(c.r,c.g,c.b);
  }
  cranio.setAttribute("color",new T.Float32BufferAttribute(cores,3));cranio.computeVertexNormals();
  m.malha(cranio,"#fff",[0,0,.03]).material.vertexColors=true;
  m.ovo(fosco,[-.046,1.617,-.059],[.497,.362,.191],.05);
  for(const s of [-1,1]){
    const p=(x:number,y:number):P=>[s*x,y-(s===1?.049:0)];
    const orbita=new T.Shape();caminho(orbita,[p(.071,1.632),p(.177,1.737),p(.379,1.685),p(.423,1.565),p(.331,1.464),p(.154,1.473)]);
    const vazio=m.malha(new T.ShapeGeometry(orbita),breu,[0,0,.197]);vazio.material.side=T.DoubleSide;
    m.gema(ocre,[s*.244,1.586-(s===1?.049:0),.217],[.074,.058,.033]).name="vale:mascara:olho:"+s;
    m.galho(fosco,[[s*.087,1.644,.165,.029],[s*.223,1.747,.17,.041],[s*.385,1.699,.181,.027],[s*.464,1.584,.097,.024]],8);
    m.galho(fosco,[[s*.418,1.469,.139,.025],[s*.297,1.401,.186,.030],[s*.189,1.349,.183,.025]],8);
    bancadaMob(artic(c,"haste:"+s,[s*.407,1.69,-.03])).galho(claro,[[s*.407,1.69,-.03,.055],[s*.576,1.834,-.093,.038],[s*.633,2.017,-.167,.025],[s*.62,2.136,-.173,.009]],9);
    const fr=bancadaMob(artic(c,"fita:"+s,[s*.329,1.378,-.067]));fr.galho(granada,[[s*.329,1.378,-.067,.046],[s*.404,1.213,-.047,.044],[s*.438,1.035,.047,.038],[s*.366,.834,.173,.020],[s*.385,.692,.21,.013]],10);
    fr.galho(ocre,[[s*.352,1.338,.012,.026],[s*.424,1.147,.014,.019],[s*.411,.943,.143,.016],[s*.359,.816,.226,.006]],8);
  }
  m.gema(granada,[.033,1.372,.198],[.052,.068,.021]).name="vale:mascara:gema";
  m.galho(breu,[[.017,2.035,.168,.014],[.124,1.921,.179,.013],[.075,1.826,.189,.012],[.132,1.774,.169,.009]],7);
  bancadaMob(artic(c,"sedimento",[.110,1.158,.082])).galho(granada,[[.110,1.158,.082,.049],[.071,.989,.166,.040],[.156,.769,.195,.027],[.132,.581,.227,.015],[.24,.463,.135,.008]],9);
  for(let i=0;i<7;i++){
    const a=i*2.399,x=.31*Math.cos(a),z=.192*Math.sin(a);
    const v=m.malha(new T.IcosahedronGeometry(1,0),i%2?ocre:fosco,[x,.44+i*.043,z+.10]);v.name="vale:mascara:po:"+i;v.scale.set(.020,.031,.024);
  }
}
