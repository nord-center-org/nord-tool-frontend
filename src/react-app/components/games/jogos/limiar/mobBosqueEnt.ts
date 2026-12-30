import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const casca="#5d5949",musgo="#687d64",âmbar="#c2bd96", escuro="#37473f";
function tronco(m:BancadaMob){
  const geo=new T.BufferGeometry(),p:number[]=[],ix:number[]=[],rgb:number[]=[],n=35;
  const níveis=[[.117,-.09,.021,.13,.105],[.332,-.062,.021,.163,.128],[.583,-.015,.003,.222,.153],[.815,.061,-.077,.234,.174],[1.021,.106,-.104,.243,.135],[1.193,.153,-.125,.156,.117],[1.332,.174,-.139,.102,.094]];
  const a=new T.Color("#4a5145"),b=new T.Color("#9d9272");
  níveis.forEach(([y,x,z,rx,rz],i)=>{for(let j=0;j<n;j++){
    const t=j/n*2*Math.PI,k=1+.11*Math.sin(t*5+i*.71)+.055*Math.cos(t*11+i*.31);
    p.push(x+Math.cos(t)*rx*k,y+.041*Math.sin(t*4+i),z+Math.sin(t)*rz*k);
    const c=a.clone().lerp(b,.35+.31*Math.sin(t*7+i*.34)**2+.13*Math.cos(t*19+i));
    rgb.push(c.r,c.g,c.b);
    if(i){const l=i*n+j,u=i*n+(j+1)%n;ix.push(l-n,u-n,l,u-n,u,l);}
  }});
  for(let i=1;i<n-1;i++){const q=(níveis.length-1)*n;ix.push(0,i,i+1,q,q+i+1,q+i);}
  geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geo.setIndex(ix);geo.computeVertexNormals();m.malha(geo,"#f2ead6");
}
export function entDeCabecaBaixa(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:ent:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.484,-.061]),m=bancadaMob(c);
  tronco(m);
  m.ovo(escuro,[.020,.770,.098],[.143,.137,.079],.10);
  m.galho(casca,[[-.095,.860,.145,.036],[0,.898,.155,.039],[.094,.874,.157,.039],[.172,.833,.125,.024]],8);
  m.galho("#a09572",[[-.076,.685,.151,.021],[-.003,.667,.181,.025],[.086,.681,.170,.019]],7);
  for(const s of [-1,1]){
    m.olho(.021+s*.053,.795,.166,.032,"#d6d99b");
    const y=s>0?.552:.417;
    const a=junta(c,"braco:"+s,[.076+s*.172,1.041,-.049]),b=junta(a,"cotovelo:"+s,[s*.387+.058,.714,.117]),ma=bancadaMob(a),mb=bancadaMob(b);
    ma.galho(casca,[[.076+s*.172,1.041,-.049,.091],[s*.308+.096,.902,.048,.072],[s*.387+.058,.714,.117,.064]],10);mb.ovo(casca,[s*.387+.058,.714,.117],[.068,.067,.066]);mb.galho(casca,[[s*.387+.058,.714,.117,.064],[s*.449+.027,y,.220,.051]],10);
    for(let j=0;j<3;j++)mb.galho("#8d8666",[[s*(.418+j*.038),y,.216,.029],[s*(.436+j*.057),y-.093,.243+j*.033,.021],[s*(.400+j*.067),y-.131,.276+j*.021,.007]],7);
    const l=junta(c,"coxa:"+s,[s*.100,.484,-.061]),j=junta(l,"joelho:"+s,[s*.195,.322,-.043]),mj=bancadaMob(j);
    bancadaMob(l).galho(escuro,[[s*.100,.484,-.061,.103],[s*.195,.322,-.043,.081]],10);mj.ovo(escuro,[s*.195,.322,-.043],[.084,.083,.083]);mj.galho(escuro,[[s*.195,.322,-.043,.081],[s*.234,.192,.028,.067],[s*.229,.066,.131,.056]],10);
    for(let k=0;k<3;k++)mj.galho(casca,[[s*(.188+k*.029),.113,.080,.038],[s*(.192+k*.057),.037,.182-k*.018,.026],[s*(.173+k*.080),.013,.255-k*.023,.008]],7);
    for(let j=0;j<4;j++){
      const y=1.172+j*.072,x=.163+s*(.067+j*.042),z=-.141-j*.039;
      const mf=bancadaMob(junta(c,"galho:"+s+":"+j,[.149+s*.034,1.102+j*.042,-.154]));mf.galho(casca,[[.149+s*.034,1.102+j*.042,-.154,.056],[x-s*.019,y,z,.048],[x+s*.055,y+.120,z-.061,.026],[x+s*.089,y+.181,z-.092,.007]],8);
      mf.folha(musgo,[x,y+.059,z],[x+s*.053,y+.105,z+.039],[x+s*.107,y+.076,z+.063],.047,âmbar);
    }
  }
  m.galho("#828766",[[.181,1.193,-.161,.021],[.204,1.114,.038,.022],[.119,.990,.132,.016],[.025,.938,.172,.013],[-.125,.860,.170,.007]],7);
}
