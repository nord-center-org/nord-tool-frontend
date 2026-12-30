import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const musgo="#5f7662",rocha="#60726d",pele="#7d9278", ventre="#d4d0a3";
type P=[number,number,number,number];
function laje(m:BancadaMob){
  const g=new T.DodecahedronGeometry(1,1),p=g.getAttribute("position"),cor:number[]=[];
  const a=new T.Color("#698c80"),b=new T.Color("#414f50"),c=new T.Color("#b1ba91");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const r=1+.09*Math.sin(x*13+z*7)+.047*Math.cos(y*19-x*8);
    p.setXYZ(i,x*.63*r,1.066+Math.sign(y)*Math.abs(y)**.68*.113+z*.035,z*.406*r);
    const color=b.clone().lerp(a,.35+y*.30+Math.cos(x*13+z*18)**2*.15).lerp(c,Math.max(0,y)*.32);
    cor.push(color.r,color.g,color.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(cor,3));g.computeVertexNormals();m.malha(g,"#e6f8e1");
}
export function gecoDoForro(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:geco:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const teto=junta(g,"laje",[0,1.066,0]),mt=bancadaMob(teto),c=junta(g,"corpo",[0,.788,-.054]),m=bancadaMob(c),cab=junta(c,"cabeca",[0,.726,.249]),mh=bancadaMob(cab);
  laje(mt);
  m.ovo(musgo,[0,.788,-.054],[.154,.132,.258],.11);
  m.ovo(ventre,[0,.710,.019],[.117,.056,.214],.17);
  mh.ovo(pele,[0,.726,.249],[.138,.099,.155],-.16);
  mh.ovo(ventre,[0,.708,.335],[.123,.056,.118],-.20);
  bancadaMob(junta(c,"cauda",[0,.789,-.238])).galho("#536e5e",[[0,.789,-.238,.073],[.048,.754,-.380,.058],[.162,.666,-.505,.047],[.302,.547,-.490,.036],[.365,.490,-.368,.024],[.319,.474,-.292,.008]],10);
  for(const s of [-1,1]){
    mh.olho(s*.111,.710,.354,.037,"#f1cf8e");
    mh.galho("#435a4f",[[s*.084,.693,.417,.007],[s*.121,.698,.371,.009],[s*.118,.708,.306,.007]],6);
    for(const z of [-.198,.099]){
      const t=z>0?1:-1;
      const k=z>0?"d":"t";m.galho(pele,[[s*.093,.788,z,.043],[s*.22,.755,z-t*.101,.033],[s*.302,.817,z-t*.072,.028],[s*.313,.950,z+.026,.021]],8).name="bosque:geco:pata:"+s+":"+k;
      const pe=bancadaMob(junta(c,"pe:"+s+":"+k,[s*.313,.950,z+.026]));
      for(let j=0;j<4;j++){
        const x=s*(.277+j*.037), y=.982+z*.033-j*.003,k=z+.058+(j-1.5)*.041;
        pe.galho("#b2b68b",[[s*.314,.950,z+.025,.012],[x,y-.011,k-.031,.010],[x+s*.018,y,k,.008]],5);
        pe.ovo(ventre,[x+s*.019,y,k],[.016,.008,.019]);
      }
    }
    for(let j=0;j<3;j++){
      const x=s*(.225+j*.11), z=-.17+j*.11;
      const caminho:P[]=[[x,1.008,z,.018],[x+s*.04,.903,z,.017],[x+s*.083,.811,z+.017,.010],[x+s*.068,.745,z+.037,.003]];
      const raiz=bancadaMob(junta(teto,"raiz:"+s+":"+j,[x,1.008,z]));raiz.galho(rocha,caminho,6);
      raiz.folha("#8ba37d",[x+s*.04,.908,z],[x+s*.087,.858,z+.034],[x+s*.131,.832,z+.044],.032,"#bac892");
    }
  }
}
