import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const folha="#5d806a",fibra="#abd0a5",seiva="#beb887";
function bractea(m:BancadaMob,k:number){
  const g=new T.BufferGeometry(),p:number[]=[],ix:number[]=[],rgb:number[]=[],a=k/6*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),l=.61+.053*Math.cos(k*3.13);
  const a1=new T.Color("#b0bd91"),a2=new T.Color("#32574d");
  for(let i=0;i<=21;i++)for(let j=0;j<=12;j++){
    const u=i/21,v=j/12*2-1,r=.069+l*u;
    const t=Math.sin(Math.PI*u**.65)**.81,k=.188*t*v,caracol=.25*u*u;
    p.push(ca*r-sa*(k+caracol),.879+.084*Math.sin(u*2)+.145*u*u+.068*v*v*t,sa*r+ca*(k+caracol));
    const c=a2.clone().lerp(a1,.26+.40*u+.17*Math.cos(v*11+u*23)**2+.14*Math.max(0,1-Math.abs(v)*6));
    rgb.push(c.r,c.g,c.b);
    if(i&&j){const b=i*13+j;ix.push(b-14,b-13,b,b-14,b,b-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#e9e7cd");
  m.galho(fibra,[[ca*.08,.896,sa*.08,.019],[ca*.34-sa*.046,.943,sa*.34+ca*.046,.013],[ca*(l+.065)-sa*.235,1.094,sa*(l+.065)+ca*.235,.004]],6);
}
export function florBumerangue(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:flor:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.841,0]),m=bancadaMob(c),rotor=junta(c,"rotor",[0,.879,0]);
  for(let k=0;k<6;k++){const a=k*Math.PI/3;bractea(bancadaMob(junta(rotor,"bractea:"+k,[.069*Math.cos(a),.879,.069*Math.sin(a)])),k);}
  m.ovo("#4e6b5c",[0,.841,0],[.178,.147,.158]);
  m.ovo("#8d9976",[0,.775,.065],[.156,.119,.122]);
  for(const s of [-1,1]){
    m.olho(s*.076,.777,.170,.032,"#ead890");
    const mf=bancadaMob(junta(c,"braco:"+s,[s*.052,.733,.071]));mf.galho(folha,[[s*.052,.733,.071,.035],[s*.098,.626,.114,.028],[s*.111,.541,.105,.023],[s*.086,.446,.131,.011]],8);
    mf.folha(folha,[s*.110,.577,.099],[s*.171,.538,.103],[s*.208,.480,.135],.043,fibra);
  }
  for(let k=0;k<5;k++){
    const a=k/5*2*Math.PI,r=(x:number,y:number,w:number):[number,number,number,number]=>[Math.cos(a)*x,y,Math.sin(a)*x,w];
    const fruto=bancadaMob(junta(c,"fruto:"+k,[Math.cos(a)*.107,.787,Math.sin(a)*.107]));fruto.galho("#849773",[r(.107,.787,.018),r(.146,.682,.018),r(.225,.625,.014),r(.215,.554,.011)],7);
    fruto.ovo(seiva,[Math.cos(a)*.214,.530,Math.sin(a)*.214],[.033,.047,.030],0,true).name="bosque:flor:semente:"+k;
  }
}
