import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function centopeiaDeOssiculos(g:T.Group){const artic=(pai:T.Group,n:string,p:T.Vector3)=>{const j=new T.Group(),q=new T.Group();j.name="vale:centopeia:"+n;j.position.copy(p);q.position.copy(p).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",new T.Vector3(0,.24,0));
  const escoria="#6a5146", osso="#c1aa86", poroso="#9d8468", areia="#b58b63", sombra="#443443";
  const eixo=new T.CatmullRomCurve3([
    new T.Vector3(.046,.438,.70),new T.Vector3(.075,.346,.423),new T.Vector3(.105,.291,.034),
    new T.Vector3(.028,.241,-.336),new T.Vector3(-.18,.204,-.623),new T.Vector3(-.49,.168,-.727),new T.Vector3(-.75,.148,-.677)
  ]);
  const pedra=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<9;i++){
    const t=.06+i*.11, p=eixo.getPointAt(t),d=eixo.getTangentAt(t),L=new T.Vector3(d.z,0,-d.x).normalize();
    const r=.205-.101*t;const k=artic(c,"anel:"+i,p),m=bancadaMob(k);
    const pi=m.malha(pedra,escoria,[p.x,p.y,p.z]);pi.scale.set(r,.115-.041*t,.196-.084*t);pi.rotation.y=Math.atan2(-d.x,-d.z);
    const a=m.ovo(i%2?osso:poroso,[p.x,p.y+.101-.035*t,p.z],[r*.43,.096-.04*t,.104-.021*t],-.22);
    a.rotation.y=pi.rotation.y;
    for(const s of [-1,1]){
      const v=(a:number,b:number,c:number)=>[p.x+s*L.x*a+d.x*c,p.y+b,p.z+s*L.z*a+d.z*c] as [number,number,number];
      m.galho(i%3===0?poroso:osso,[[...v(.021,.092,0),.047],[...v(r*.73,.069,.022),.036],[...v(r*.93,.015,.065),.031],[...v(r*.75,-.058,.097),.026]],8);
      const base=v(r*.71,-.044,0), meio=v(r*1.49,-.078,-.039);
      const p1=v(r*1.83,-.164,.024),p2=v(r*1.94,-p.y+.034,.074);
      const l=bancadaMob(artic(k,"pata:"+i+":"+s,new T.Vector3(...base)));l.galho(poroso,[[...base,.047],[...meio,.037],[p1[0],Math.max(.09,p1[1]),p1[2],.029],[...p2,.015]],7);
      l.ovo(escoria,[p2[0],.021,p2[2]],[.028,.021,.033]);
    }
    if(i%2===0){
      const f=m.malha(pedra,areia,[p.x+.05,p.y+.153-.036*t,p.z+.02]);f.scale.set(.046,.025,.056);
    }
  }
  const h=artic(c,"cabeca",new T.Vector3(.028,.40,.70)),m=bancadaMob(h);m.ovo(osso,[.028,.432,.771],[.215,.150,.209],.21);
  m.ovo(poroso,[.028,.36,.832],[.174,.077,.165],.06);
  for(const s of [-1,1]){
    m.ovo(sombra,[.028+s*.108,.444,.900],[.068,.056,.039]);
    m.olho(.028+s*.108,.448,.935,.037,"#d78c64");
    m.galho(escoria,[[.028+s*.144,.49,.838,.027],[.028+s*.229,.54,.866,.020],[.028+s*.277,.582,.987,.011],[.028+s*.265,.586,1.05,.006]],8);
    bancadaMob(artic(h,"mandibula:"+s,new T.Vector3(.028+s*.103,.349,.916))).galho(poroso,[[.028+s*.103,.349,.916,.039],[.028+s*.161,.303,.991,.031],[.028+s*.125,.273,1.06,.014]],8);
  }
  m.galho(escoria,[[-.014,.399,.952,.014],[.029,.387,.976,.017],[.074,.397,.955,.014]],7);
}
