import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const rosa="#b97688", violeta="#64526d", mar="#39746e", creme="#f0b4a7";
export function anemonaDoCanto(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:anemona:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.115,-.025]),m=bancadaMob(c),mn=bancadaMob(artic(c,"nucleo",[0,.543,.043]));

  m.ovo(mar,[0,.115,-.025],[.292,.110,.261]);
  const contorno=[[.024,.015],[.151,.028],[.251,.082],[.275,.172],[.238,.262],[.184,.322],[.187,.395],[.246,.427],[.291,.477],[.302,.519],[.269,.528],[.231,.477],[.167,.461],[.101,.432],[.039,.410]].map(([x,y])=>new T.Vector2(x,y));
  const g=new T.LatheGeometry(contorno,60),p=g.getAttribute("position"),rgb:number[]=[];
  const nacre=new T.Color("#bc86a0"), base=new T.Color("#436f72");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);
    const r=1+.061*Math.cos(17*a+y*6)+.024*Math.sin(29*a-y*11);
    p.setXYZ(i,x*r,y+.022*Math.sin(a*3+y*9)*(y/.53)**3,z*r);
    const c=base.clone().lerp(nacre,.29+.4*y/.53+.22*Math.sin(17*a+y*6)**2);rgb.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();m.malha(g,"#fdf0d9");
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=i%2?.191:.149, x=r*Math.cos(a),z=r*Math.sin(a);
    const h=.60+.20*Math.sin(i*1.12)**2+(i===4?.08:0), lado=.347+.06*Math.cos(i*3.3);
    m.galho(i%2?rosa:violeta,[[x,.449,z,.039],[x*1.38,.555,z*1.32,.031],[Math.cos(a-.11)*lado,h,z*1.66,.021],[Math.cos(a-.23)*(lado+.036),h-.038,Math.sin(a-.23)*(lado+.036),.011]],8).name="recife:anemona:tentaculo:"+i;
    m.ovo(i%3?creme:"#e7a6ba",[Math.cos(a-.23)*(lado+.036),h-.043,Math.sin(a-.23)*(lado+.036)],[.019,.021,.019],0,true).name="recife:anemona:luz:"+i;
  }
  m.ovo("#436473",[0,.469,.027],[.129,.071,.117]);
  mn.gema("#b6e1c3",[0,.543,.043],[.063,.049,.056]);
  for(const s of [-1,1]){
    m.olho(s*.080,.278,.197,.026,"#f5d0ac");
    for(let i=0;i<4;i++){
      const a=-.95+i*.66;
      bancadaMob(artic(c,"raiz:"+s+":"+i,[s*.143,.128,Math.sin(a)*.188])).galho(mar,[[s*.143,.128,Math.sin(a)*.188,.051],[s*(.271+.030*Math.sin(i)),.069,Math.sin(a)*.236,.041],[s*(.329+.034*Math.sin(i)),.040,Math.sin(a)*.264+.049,.026]],8);
    }
  }
}
