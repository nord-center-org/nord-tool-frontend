import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const areia="#9f8b7b", musgo="#49736f", escuro="#344c53", rosa="#b86778";
export function tartarugaDeGorgonia(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:tartaruga:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.340,-.057]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.266,.352]),mh=bancadaMob(h),mt=bancadaMob(artic(c,"cauda",[0,.235,-.460]));

  const g=new T.SphereGeometry(1,42,28),p=g.getAttribute("position"),rgb:number[]=[];
  const c0=new T.Color("#453d46"),c1=new T.Color("#b49583"),c2=new T.Color("#7d9993");
  // Placas com nervuras e juntas escuras, sobre um casco contínuo.
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const a=Math.atan2(z,x), f=Math.abs(Math.sin(a*7+.45*y));
    const faixa=Math.abs(Math.sin((Math.max(0,y)**.75)*Math.PI*3.4));
    p.setXYZ(i,x*(.397+.010*f),.154*y+.191*Math.max(0,y)+.016*f*faixa,z*(.494+.012*f));
    const c=c0.clone().lerp(c1,.13+.72*Math.sqrt(f*faixa)).lerp(c2,.25*Math.sin(x*31+z*27)**2);rgb.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();m.malha(g,"#eee0d2",[0,.340,-.057]);
  mh.ovo(escuro,[0,.266,.352],[.157,.138,.188],-.15);
  mh.ovo(musgo,[0,.274,.488],[.122,.099,.140],-.22);
  mh.ovo(areia,[0,.214,.565],[.096,.041,.072],.12);
  mt.galho(musgo,[[0,.235,-.460,.073],[.093,.133,-.545,.054],[.138,.091,-.640,.012]],9);
  for(const s of [-1,1]){
    mh.olho(s*.090,.294,.573,.026,"#f3c9a0");
    mh.galho(escuro,[[s*.031,.323,.588,.019],[s*.085,.339,.552,.021],[s*.108,.311,.529,.016]],7);
    for(const z of [-.323,.265]){
      const mp=bancadaMob(artic(c,"pata:"+s+":"+z,[s*.22,.293,z]));mp.galho(musgo,[[s*.22,.293,z,.108],[s*.366,.172,z+.027,.088],[s*.415,.083,z+.114,.072]],9);
      mp.ovo(escuro,[s*.398,.064,z+.087],[.111,.060,.141],.22);
      for(let k=-1;k<=1;k++)mp.galho(areia,[[s*.409+.044*k,.062,z+.172,.021],[s*.416+.050*k,.023,z+.228,.006]],6);
    }
    for(let j=0;j<3;j++){
      const x=s*(.105+.065*j), z=-.29+j*.147, y=.640-.054*j;
      const mg=bancadaMob(artic(c,"gorgonia:"+s+":"+j,[x,y-.08,z]));mg.galho(rosa,[[x,y-.08,z,.029],[x+s*.034,y+.088,z-.031,.025],[x+s*.060,y+.201-.039*j,z-.080,.011]],8);
      for(let k=0;k<3;k++){
        const h=y+.016+.047*k,u=s*(.083+.017*k)*(j===1?1.26:1);
        mg.galho(k%2?"#c98489":"#dba69c",[[x+s*.018,h,z-.022,.019],[x+u,h+.037,z-.026+s*.023,.014],[x+u*1.48,h+.071,z-.069+s*.037,.004]],7);
        mg.galho(rosa,[[x+u*.78,h+.029,z-.025+s*.021,.012],[x+u*1.08,h+.072,z-.043+s*.028,.008],[x+u*1.17,h+.112,z-.073+s*.034,.003]],6);
        mg.galho("#c98287",[[x+u*.99,h+.039,z-.036+s*.023,.009],[x+u*1.42,h+.053,z-.026+s*.042,.006],[x+u*1.56,h+.081,z-.038+s*.064,.003]],6);
      }
    }
  }
}
