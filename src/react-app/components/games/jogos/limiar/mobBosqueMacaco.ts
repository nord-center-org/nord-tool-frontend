import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

const pelo="#667a66",frente="#9a9e78", madeira="#6f6851",escuro="#3d5349";
export function macacoDosPendoes(root:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:macaco:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const galho=junta(root,"galho",[0,1.674,-.02]),mg=bancadaMob(galho),c=junta(root,"corpo",[0,1.674,-.02]),m=bancadaMob(c),cab=junta(c,"cabeca",[.016,1.111,.073]),mh=bancadaMob(cab);
  const g=new T.SphereGeometry(1,32,22),p=g.getAttribute("position"),rgb:number[]=[];
  const base=new T.Color(pelo),barba=new T.Color(frente);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=1+.03*Math.sin(y*23+z*17+x*11);
    p.setXYZ(i,x*(.275+y*.041)*v,.782+y*.290,z*.222*v);
    const c=base.clone().lerp(barba,Math.max(0,z)**2*.49+.11*Math.sin(x*23+y*32)**2);
    rgb.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();m.malha(g,"#eee9d4");
  mg.galho(madeira,[[-.652,1.645,-.216],[-.432,1.682,-.101],[-.201,1.675,-.020],[.085,1.706,.072],[.407,1.670,.049],[.621,1.689,-.036]].map(([x,y,z],i)=>[x,y,z,.068-.007*i]),10);
  mh.ovo(pelo,[.016,1.111,.073],[.201,.195,.162],-.14);
  mh.ovo(frente,[.028,1.089,.168],[.145,.136,.122],-.15);
  mh.ovo("#6d795f",[.031,1.024,.228],[.145,.073,.094],.13);
  mh.ovo(escuro,[.035,1.077,.268],[.055,.027,.032]);
  mh.galho("#59664d",[[-.079,1.009,.297,.010],[.031,.993,.319,.011],[.135,1.013,.290,.010]],6);
  for(const s of [-1,1]){
    const x=s*.411,z=s>0?.061:-.101;
    const a=junta(c,"braco:"+s,[s*.159,.929,.014]),b=junta(a,"cotovelo:"+s,[s*.322,1.143,z+.081]),ma=bancadaMob(a),mb=bancadaMob(b);ma.galho(pelo,[[s*.159,.929,.014,.108],[s*.322,1.143,z+.081,.083]],10);mb.ovo(pelo,[s*.322,1.143,z+.081],[.086,.086,.085]);mb.galho(pelo,[[s*.322,1.143,z+.081,.083],[s*.387,1.341,z+.014,.064],[x,1.57,z+.044,.052]],10);
    ma.ovo(pelo,[s*.214,.966,.020],[.106,.113,.108],s*.12);
    mb.ovo(frente,[x,1.574,z+.039],[.073,.085,.061]);
    for(let k=0;k<3;k++){
      const t=x+(k-1)*.032;
      mb.galho(frente,[[t,1.580,z+.067,.020],[t,1.674,z+.049,.018],[t,1.72,z+.012,.014],[t,1.689,z-.031,.007]],6);
    }
    mh.ovo(pelo,[s*.167,1.139,.070],[.069,.075,.047]);mh.ovo("#a89678",[s*.187,1.145,.102],[.038,.048,.020]);
    mh.olho(s*.088,1.144,.241,.031,"#e4cb88");
    const y=s>0?.493:.532;
    const l=bancadaMob(junta(c,"perna:"+s,[s*.137,.640,.031]));l.galho(pelo,[[s*.137,.640,.031,.104],[s*.210,y+.097,.122,.103],[s*.171,y-.043,.218,.073],[s*.136,y-.151,.190,.047]],10);
    for(let j=-1;j<=1;j++)l.galho(frente,[[s*.140+j*.026,y-.133,.192,.020],[s*.129+j*.029,y-.172,.249,.014],[s*.128+j*.032,y-.157,.283,.006]],6);
    for(let j=0;j<3;j++){
      const x=s*(.238+j*.11),z=s>0?.046:-.127,y=1.660+.031*Math.sin(j*2);
      const mf=bancadaMob(junta(galho,"folha:"+s+":"+j,[x,y,z]));mf.galho(escuro,[[x,y,z,.017],[x+s*.064,y-.126,z-.016,.014],[x+s*.072,y-.237,z+.002,.006]],6);
      mf.folha("#8aa280",[x+s*.064,y-.124,z-.011],[x+s*.119,y-.168,z+.013],[x+s*.161,y-.213,z+.039],.038,"#bbc59a");
    }
  }
  bancadaMob(junta(c,"cauda",[.021,.568,-.150])).galho(escuro,[[.021,.568,-.150,.075],[-.139,.429,-.278,.059],[-.313,.405,-.334,.047],[-.434,.416,-.268,.033],[-.460,.515,-.163,.020],[-.398,.577,-.111,.007]],9);
}
