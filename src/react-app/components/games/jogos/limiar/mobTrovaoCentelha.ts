import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const metal="#67788d",cobre="#ab816c", vidro="#748a9e";
function calha(m:BancadaMob,s:number){
  const geo=new T.BufferGeometry(),p:number[]=[],ix:number[]=[],rgb:number[]=[];
  const zinco=new T.Color("#899ba7"),escuro=new T.Color("#394352");
  for(let i=0;i<=19;i++)for(let j=0;j<=12;j++){
    const u=i/19,a=(j/12*1.25-.625)*Math.PI,r=.15+.028*Math.sin(Math.PI*u);
    const x=s*(.207+r*Math.sin(a)+.152*u),y=.947-.58*u+.086*Math.cos(a),z=.161-r*Math.cos(a)-.112*u+.07*Math.sin(u*Math.PI);
    p.push(x,y,z);
    const c=zinco.clone().lerp(escuro,.33+.24*Math.cos(a*5+u*19)**2+.15*u);
    rgb.push(c.r,c.g,c.b);
    if(i&&j){const b=i*13+j;ix.push(b-14,b-13,b,b-14,b,b-1);}
  }
  geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geo.setIndex(ix);geo.computeVertexNormals();m.malha(geo,"#e3ebf9").material.metalness=.22;
  for(let j=0;j<3;j++){
    const y=.843-j*.145, x=s*(.211+j*.041);
    m.galho(cobre,[[x-s*.114,y+.029,.157,.011],[x-s*.078,y+.008,.089,.013],[x,y,.066,.013],[x+s*.083,y+.019,.094,.013],[x+s*.126,y+.037,.168,.011]],7);
  }
}
export function centelhaDaCalha(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:centelha:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.749,.048]),m=bancadaMob(c),mi=bancadaMob(junta(c,"nucleo",[0,.763,.153])),mp=bancadaMob(junta(c,"pendulo",[0,.588,.038]));

  for(const s of [-1,1])calha(bancadaMob(junta(c,"calha:"+s,[s*.207,.947,.161])),s);
  m.ovo("#354657",[0,.749,.048],[.194,.239,.175]);
  mi.ovo(vidro,[0,.763,.153],[.135,.155,.072]);
  for(const s of [-1,1]){
    mi.olho(s*.053,.796,.211,.028,"#c9e8f3");
    m.galho(metal,[[s*.117,.912,.072,.037],[s*.213,.998,.094,.033],[s*.270,.980,.118,.023]],8);
    bancadaMob(junta(c,"fio:"+s,[s*.084,.674,.218])).galho("#98b7c7",[[s*.084,.674,.218,.009],[s*.102,.626,.198,.009],[s*.144,.567,.154,.007],[s*.190,.485,.177,.005]],5,true);
  }
  const anel=bancadaMob(junta(c,"anel",[0,.850,.087])).malha(new T.TorusGeometry(.168,.021,7,26),cobre,[0,.850,.087]);anel.rotation.x=-Math.PI/2+.19;
  mi.gema("#a6d4f2",[0,1.003,.075],[.071,.088,.057]);
  mp.galho(metal,[[0,.588,.038,.054],[.016,.459,.075,.043],[-.018,.394,.096,.023]],7);
  mp.gema("#c4e2f3",[-.017,.391,.099],[.041,.095,.043]);
}
