import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const pelo="#43534e",talo="#617863",veludo="#7a9a7d";
function asa(m:BancadaMob,s:number){
  const p:number[]=[],ix:number[]=[],rgb:number[]=[],g=new T.BufferGeometry(), n=20;
  const curvas=[[.112,1.02,.030],[.30,1.097,.026],[.53,.957,-.063],[.713,.805,-.141],[.640,.755,-.196],[.572,.617,-.22],[.509,.653,-.142],[.394,.504,-.168],[.344,.578,-.109],[.235,.469,-.089],[.146,.551,-.037],[.068,.690,-.009]];
  const escura=new T.Color("#3e6352"),clara=new T.Color("#9ba689");
  for(let i=0;i<curvas.length-1;i++){
    const A=new T.Vector3(...curvas[i]), B=new T.Vector3(...curvas[i+1]), raiz=new T.Vector3(.111,.822,-.007);
    const id=p.length/3;
    for(let j=0;j<=n;j++)for(let k=0;k<=3;k++){
      const u=j/n,v=k/3,V=A.clone().lerp(B,u).lerp(raiz,1-v);
      V.y-=.014*Math.sin(Math.PI*u)*v;V.z-=.027*Math.sin(Math.PI*v)*Math.sin(u*Math.PI);
      p.push(s*V.x,V.y,V.z);
      const c=escura.clone().lerp(clara,.26+.36*v+.17*Math.sin(j*3.9+i*3.18)**2);
      rgb.push(c.r,c.g,c.b);
      if(j&&k){const a=id+j*4+k;ix.push(a-5,a-4,a,a-5,a,a-1);}
    }
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#dcead7").material.roughness=.72;
  m.galho(pelo,[[s*.094,.926,.016,.044],[s*.248,1.063,.032,.035],[s*.310,1.094,.025,.022],[s*.528,.953,-.064,.013],[s*.714,.804,-.138,.005]],8);
  for(const j of [5,7,9]){
    const [x,y,z]=curvas[j];
    m.galho(talo,[[s*.22,1.034,.018,.017],[s*(x*.79),(.882+y)*.5,z*.57,.013],[s*x,y,z,.004]],6);
  }
}
export function morcegoDeMusgo(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:morcego:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.802,.01]),m=bancadaMob(c),head=junta(c,"cabeca",[0,.981,.059]),mh=bancadaMob(head);
  m.ovo(pelo,[0,.802,.01],[.151,.214,.128],-.08);
  m.ovo("#778d74",[0,.793,.082],[.126,.161,.102],.16);
  mh.ovo(pelo,[0,.981,.059],[.129,.104,.126]);
  mh.ovo("#97a584",[0,.944,.143],[.075,.050,.080]);
  mh.ovo("#334840",[0,.974,.208],[.041,.023,.019]);
  for(const s of [-1,1]){
    const a=junta(c,"asa:"+s,[s*.094,.926,.016]);asa(bancadaMob(a),s);
    mh.olho(s*.078,1.004,.159,.027,"#e5ce97");
    bancadaMob(junta(head,"orelha:"+s,[s*.071,1.049,.083])).folha(talo,[s*.071,1.049,.083],[s*.121,1.161,.041],[s*.102,1.278,.012],.059,"#aab695");
    const pe=bancadaMob(junta(c,"garra:"+s,[s*.083,.688,.035]));pe.galho(pelo,[[s*.083,.688,.035,.026],[s*.101,.607,.074,.020],[s*.117,.534,.086,.015],[s*.096,.507,.105,.008]],7);
    for(const j of [-1,1])pe.galho("#a9b395",[[s*.102,.524,.095,.010],[s*.111+j*.018,.496,.123,.007],[s*.112+j*.029,.488,.136,.004]],5);
    for(let j=0;j<3;j++){
      const x=s*(.081+j*.026),y=.912-j*.046;
      bancadaMob(junta(c,"musgo:"+s+":"+j,[x,y,.124])).folha(veludo,[x,y,.124],[x+s*.054,y-.014,.157],[x+s*.088,y-.036,.131],.025,"#b4bd91");
    }
  }
}
