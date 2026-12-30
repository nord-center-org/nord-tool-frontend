import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const bronze="#aa815a",ferro="#414d60",zinco="#acb6b8";
function sino(m:BancadaMob){
  const pontos=[new T.Vector2(.063,.60),new T.Vector2(.101,.566),new T.Vector2(.156,.515),new T.Vector2(.174,.398),new T.Vector2(.179,.265),new T.Vector2(.218,.141),new T.Vector2(.296,.075),new T.Vector2(.314,.041),new T.Vector2(.299,.014),new T.Vector2(.276,.044),new T.Vector2(.207,.115),new T.Vector2(.161,.254),new T.Vector2(.154,.387),new T.Vector2(.127,.504),new T.Vector2(.062,.550)];
  const g=new T.LatheGeometry(pontos,44,.72,Math.PI*2-1.44),p=g.getAttribute("position"),rgb:number[]=[];
  const luz=new T.Color("#a77f59"),canto=new T.Color("#3d6065");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
    const c=luz.clone().lerp(canto,.21+.26*Math.sin(a*23-y*13)**2+.24*Math.max(0,Math.cos(a*4-y*17))*(1-y));
    rgb.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));m.malha(g,"#f8e6ca",[0,.321,0]).material.metalness=.32;
  for(const [r,y] of [[.304,.362],[.183,.596],[.157,.82]]){
    const a=m.malha(new T.TorusGeometry(r,.012,8,29,Math.PI*2-1.44),bronze,[0,y,0]);a.rotation.x=Math.PI/2;a.rotation.z=Math.PI/2+.72;
  }
}
export function sinoTormenta(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:sino:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.525,0]);const ms=bancadaMob(junta(c,"campana",[0,.846,.022])),mb=bancadaMob(junta(c,"badalo",[0,.846,.022])),mn=bancadaMob(junta(c,"nucleo",[.018,.633,.137]));

  sino(ms);
  ms.galho(zinco,[[-.126,.854,-.068,.044],[-.123,1.016,-.045,.040],[0,1.110,-.038,.036],[.125,1.006,-.047,.032],[.116,.864,-.064,.030]],10);
  mb.galho(ferro,[[0,.846,.022,.037],[.006,.649,.063,.024],[.016,.461,.077,.019],[.037,.342,.101,.024]],8);
  mb.ovo("#755c46",[.033,.322,.111],[.070,.095,.063],.24);
  mn.gema("#a8d2ea",[.018,.633,.137],[.058,.075,.073]);
  for(const s of [-1,1]){
    ms.olho(s*.089,.698,.186,.033,"#c5e4f2");
    for(let j=0;j<2;j++){
      const z=.115-j*.304;
      const u=junta(c,"coxa:"+s+":"+j,[s*.151,.525,z]),mu=bancadaMob(u),ml=bancadaMob(junta(u,"perna:"+s+":"+j,[s*.360,.187,z+.011]));mu.galho(ferro,[[s*.151,.525,z,.069],[s*.286,.442,z-.020,.065],[s*.360,.187,z+.011,.053]],9);ml.galho(ferro,[[s*.360,.187,z+.011,.053],[s*.386,.086,z+.102,.043]],9);
      mu.ovo(zinco,[s*.361,.19,z+.024],[.066,.066,.058]);
      ml.ovo(ferro,[s*.389,.055,z+.133],[.078,.052,.090],-.04);
      for(let k=-1;k<=1;k++)ml.galho(bronze,[[s*.390+k*.028,.040,z+.176,.016],[s*.394+k*.036,.013,z+.219,.006]],5);
    }
    for(let j=0;j<4;j++)ms.galho(zinco,[[s*(.113+j*.023),.755-j*.079,.121+j*.035,.012],[s*(.128+j*.022),.736-j*.083,.150+j*.032,.014]],5);
  }
}
