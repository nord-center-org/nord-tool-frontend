import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const malva="#826081", fundo="#55516b", boca="#cfaca5", ceramica="#b27d67";
export function polvoDaAnfora(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:polvo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.350,.082]),m=bancadaMob(c),an=artic(c,"anfora",[-.025,.130,-.100]),ma=bancadaMob(an),h=artic(c,"cabeca",[0,.534,.166]),mh=bancadaMob(h);

  m.ovo(malva,[0,.350,.082],[.257,.230,.240],-.29);
  mh.ovo("#a17592",[0,.534,.166],[.204,.212,.183],.21);
  const perfil=[[.172,.135],[.232,.181],[.287,.286],[.306,.446],[.266,.612],[.200,.718],[.144,.773],[.139,.845],[.174,.861],[.170,.887],[.126,.881],[.113,.846],[.121,.771],[.177,.714],[.242,.608],[.282,.452],[.267,.286],[.203,.189]].map(([x,y])=>new T.Vector2(x,y));
  const g=new T.LatheGeometry(perfil,42,.71,4.94),p=g.getAttribute("position"),rgb:number[]=[];
  const c0=new T.Color(ceramica),c1=new T.Color("#527c78");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
    const iOnda=.014*Math.sin(a*14+y*13)+.011*Math.cos(y*47+a*21);
    p.setXYZ(i,x*(1+iOnda),y+.038*Math.sin(a*8)*(1-.35*y),z*(1+iOnda));
    const c=c0.clone().lerp(c1,.24+.30*Math.sin(a*12+y*24)**2+.18*Math.sin(y*79)**2);rgb.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const o=ma.malha(g,"#fff5e5",[-.025,.130,-.100]);o.rotation.set(.31,0,-.20);o.updateMatrixWorld();
  const baseSuc=new T.SphereGeometry(1,8,5);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+.23,s=i%2?-1:1,long=.51+.093*Math.cos(i*1.85);
    const at=(q:number,r:number,y:number)=>[Math.sin(a+q)*r,y,Math.cos(a+q)*r] as [number,number,number];
    m.galho(i%3?malva:"#926584",[[...at(0,.15,.294),.088],[...at(-.13*s,.31,.153),.070],[...at(.04*s,long*.82,.098),.046],[...at(.41*s,long,.048),.031],[...at(.70*s,long-.091,.113),.018],[...at(.87*s,long-.106,.168+.027*Math.cos(i)),.007]],9).name="recife:polvo:braco:"+i;
    for(let j=0;j<5;j++){
      const q=.09+j*.103,r=long*(.81+.17*Math.sin(j*.56));
      const ventosa=m.malha(baseSuc,boca,at(q*s,r,.115-.011*j));ventosa.scale.setScalar(.021-.002*j);ventosa.name="recife:polvo:ventosa:"+i+":"+j;
    }
  }
  for(const s of [-1,1]){
    mh.olho(s*.126,.533,.303,.042,"#ecc391");
    mh.galho(fundo,[[s*.065,.564,.316,.027],[s*.106,.592,.298,.023],[s*.151,.571,.273,.021]],7);
    const alca=([[s*.272,.55,0,.031],[s*.372,.605,-.015,.029],[s*.337,.714,-.014,.026],[s*.165,.803,0,.025]] as const).map(([x,y,z,r]):[number,number,number,number]=>{const q=o.localToWorld(new T.Vector3(x,y,z));return [q.x,q.y,q.z,r];});
    ma.galho("#688980",alca,8);
  }
}
