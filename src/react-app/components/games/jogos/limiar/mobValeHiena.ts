import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function hienaDosEstratos(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:hiena:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,.70,0]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.79,.42]),hm=bancadaMob(h);const j=artic(h,"mandibula",[0,.72,.82]),jm=bancadaMob(j);
  const couro="#a07a5f", garra="#59443f", sombra="#6d5052", pedra="#cab38e";
  const mat=new T.SphereGeometry(1,27,22),p=mat.getAttribute("position"),col:number[]=[];
  const C=new T.Color(couro), B=new T.Color("#6e504e"), D=new T.Color("#c09e7c");
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i),y=p.getY(i),x=p.getX(i);
    const v=Math.cos(18*z+2.2*Math.cos(x*10))*Math.sin(y*17+z*6);
    const b=T.MathUtils.smoothstep(v,.40,.93)*.61;
    const c=C.clone().lerp(B,b+Math.max(0,y)*.19).lerp(D,T.MathUtils.smoothstep(-y,.30,1)*.62);
    col.push(c.r,c.g,c.b);
  }
  mat.setAttribute("color",new T.Float32BufferAttribute(col,3));
  const corpo=m.malha(mat,"#ffffff",[0,.708,-.184]);corpo.scale.set(.309,.316,.682);corpo.rotation.x=-.22;
  corpo.material.vertexColors=true;corpo.material.roughness=.94;
  m.ovo(couro,[0,.794,.288],[.324,.363,.344],.25);
  hm.ovo(couro,[0,.853,.559],[.249,.299,.321],.39);
  hm.ovo(couro,[0,.861,.757],[.199,.203,.201],.06);
  hm.ovo(sombra,[0,.804,.944],[.149,.103,.193],.26);
  hm.ovo(garra,[0,.785,1.096],[.113,.065,.047],-.17);
  jm.ovo("#855f51",[0,.690,.903],[.122,.067,.168],-.16);
  for(const s of [-1,1]){
    const em=bancadaMob(artic(h,"orelha:"+s,[s*.14,.97,.70]));const ore=em.ovo(sombra,[s*.142,1.055,.698],[.075,.114,.063],-.07);ore.rotation.z=-s*.26;
    const dentro=em.ovo("#aa847b",[s*.155,1.069,.746],[.046,.073,.023],-.1);dentro.rotation.z=-s*.26;
    hm.olho(s*.112,.899,.891,.037,"#dc9c64");
    hm.galho(garra,[[s*.058,.939,.913,.022],[s*.135,.940,.874,.026],[s*.169,.917,.827,.023]],7);
    jm.ovo(pedra,[s*.087,.746,1.024],[.023,.047,.019],.36);
    for(let i=0;i<2;i++){
      const front=i===0,z=front?.244:-.551,x=s*(front?.208:.224);
      const l=artic(c,"coxa:"+s+":"+i,[x,front?.72:.60,z]),lm=bancadaMob(l);lm.ovo(couro,[x,front?.665:.536,z],[front?.141:.139,front?.267:.215,.184],front?.17:.36);
      const k:[number,number,number]=[x+s*.027,front?.392:.287,z+(front?.031:-.14)];lm.galho(sombra,[[x,front?.607:.485,z,.101],[...k,.077]],9);const fm=bancadaMob(artic(l,"canela:"+s+":"+i,k));fm.ovo(sombra,k,[.078,.081,.077]);fm.galho(sombra,[[...k,.077],[x+s*.055,.087,z+.065,.053]],10);
      fm.ovo(garra,[x+s*.068,.061,z+.112],[.084,.061,.139]);
      for(let k=-1;k<=1;k++)fm.ovo(pedra,[x+s*.068+k*.043,.018,z+.224],[.016,.018,.036]);
    }
    for(let i=0;i<4;i++){
      const z=-.399+i*.135, x=s*(.303+.01*Math.cos(i)), y=.756+.072*i/3;
      m.galho(i%2?pedra:"#ab9273",[[s*.174,y+.194,z-.035,.022],[s*.257,y+.116,z-.032,.039],[x,y,z,.035],[s*.276,y-.089,z+.034,.012]],8);
    }
  }
  const cerda=new T.ConeGeometry(.055,.205,6);cerda.translate(0,.068,0);
  for(let i=0;i<13;i++){
    const t=i/12,z=-.52+t*1.075,y=.90+t*.224;
    const c=m.malha(cerda,i%2?"#715052":garra,[.021*Math.sin(i*1.1),y-.049,z]);c.rotation.x=-.45;c.scale.set(1+.15*Math.sin(i),.78+.45*t,1);
  }
  bancadaMob(artic(c,"cauda",[0,.632,-.767])).galho(sombra,[[0,.632,-.767,.081],[-.075,.459,-.891,.062],[-.172,.373,-.99,.044],[-.275,.388,-.982,.025]],9);
}
