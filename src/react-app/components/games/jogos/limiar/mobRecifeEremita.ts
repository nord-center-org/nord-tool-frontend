import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const shell="#9db6ad", corpo="#46545d", junta="#6f8a86", cobre="#c88f7c";
export function eremitaDeNacre(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:eremita:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.193,.070]),m=bancadaMob(c),ms=bancadaMob(artic(c,"concha",[0,.164,-.092])),h=artic(c,"cabeca",[0,.207,.253]),mh=bancadaMob(h);

  const pos:number[]=[],idx:number[]=[],rgb:number[]=[];
  const mar=new T.Color("#49776e"),borda=new T.Color("#f3d7c1"),nacre=new T.Color("#a9bed2");
  for(let i=0;i<=34;i++)for(let j=0;j<=48;j++){
    const t=i/34,a=j/48*2*Math.PI, r=(i===34?0:Math.sin(.09+t*(Math.PI-.13))**.71);
    const estria=Math.cos(12*a+t*.50), f=r*(1+.10*estria), canal=Math.cos(44*t+a*.23);
    const x=.292*Math.cos(a)*f*(.88+.19*t);
    const y=.164+t*.516+.030*Math.cos(a)*r-.059*Math.sin(a)*r;
    const z=-.092+.243*Math.sin(a)*f-.132*t;
    pos.push(x,y,z);
    const c=mar.clone().lerp(nacre,.37+.26*estria).lerp(borda,.22+.19*canal+.20*(1-t));
    rgb.push(c.r,c.g,c.b);
    if(i&&j){const k=i*49+j;idx.push(k-50,k-49,k,k-50,k,k-1);}
  }
  const malha=new T.BufferGeometry();malha.setAttribute("position",new T.Float32BufferAttribute(pos,3));malha.setAttribute("color",new T.Float32BufferAttribute(rgb,3));malha.setIndex(idx);malha.computeVertexNormals();ms.malha(malha,"#fff6ea");
  m.ovo(corpo,[0,.193,.070],[.202,.131,.241],-.14);
  mh.ovo(junta,[0,.207,.253],[.127,.090,.132]);
  for(const s of [-1,1]){
    const me=bancadaMob(artic(h,"olho:"+s,[s*.063,.232,.300]));me.galho(cobre,[[s*.063,.232,.300,.017],[s*.082,.313,.328,.015],[s*.097,.329,.345,.018]],7);
    me.olho(s*.097,.330,.357,.026,"#ffe7be");
    for(let j=0;j<3;j++){
      const z=.120-j*.136;
      const ml=bancadaMob(artic(c,"pata:"+s+":"+j,[s*.12,.210,z]));ml.galho(junta,[[s*.12,.210,z,.043],[s*(.253+j*.013),.163,z-.034,.041],[s*.34,.066,z-.001,.027],[s*.381,.024,z+.054,.015]],8);
      ml.ovo(shell,[s*.264,.166,z-.038],[.062,.040,.033],.25);
    }
    const p=s===1?1.22:.79;
    const a=artic(c,"braco:"+s,[s*.128,.211,.224]),ma=bancadaMob(a),pinca=artic(a,"pinca:"+s,[s*.268,.146,.416]),mp=bancadaMob(pinca);ma.galho(corpo,[[s*.128,.211,.224,.053],[s*.241,.137,.293,.049],[s*.266,.149,.364,.047]],9);
    mp.ovo(shell,[s*.268,.146,.416],[.072*p,.052*p,.082*p],.12);
    for(const k of [-1,1]){
      bancadaMob(artic(pinca,"dedo:"+s+":"+k,[s*.268+k*.037*p,.149,.435])).galho(cobre,[[s*.268+k*.037*p,.149,.435,.040*p],[s*.267+k*.068*p,.164,.516,.027*p],[s*.269+k*.020*p,.154,.555,.008*p]],8);
    }
  }
}
