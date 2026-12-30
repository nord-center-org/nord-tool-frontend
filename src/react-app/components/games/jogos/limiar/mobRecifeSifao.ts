import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const borde="#d79a91", fundo="#366f77", creme="#f0c6a6";
export function sifaoDeVela(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:sifao:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.558,.042]),m=bancadaMob(c),mv=bancadaMob(artic(c,"vela",[0,.625,0]));

  // Uma bóia achatada nada de lado; as velas saem do dorso, não dos olhos.
  m.ovo(fundo,[0,.558,.042],[.137,.117,.335],-.13);
  m.ovo("#88b2ab",[0,.595,.051],[.128,.091,.304],-.14);
  for(const s of [-1,1]){
    m.olho(s*.069,.588,.338,.023,"#f4d5ac");
    const mn=bancadaMob(artic(c,"nadadeira:"+s,[s*.041,.492,.271]));mn.galho("#6a8a86",[[s*.041,.492,.271,.016],[s*.151,.422,.127,.022],[s*.227,.465,-.019,.018],[s*.166,.531,-.123,.012]],7);
    mn.folha("#739797",[s*.062,.527,.255],[s*.244,.415,.135],[s*.226,.456,-.091],.08,creme);
    m.galho(borde,[[s*.063,.553,.341,.011],[s*.084,.514,.316,.017],[s*.073,.518,.255,.011]],7);
    for(let k=0;k<6;k++){
      const z=.132-k*.058;
      m.galho(k%2?borde:creme,[[s*.044,.499,z,.017],[s*.063,.417,z+.011,.013],[s*(.093+k*.012),.347+.012*Math.cos(k),z-.034,.009],[s*(.073+k*.012),.283+.007*k,z-.072,.002]],7).name="recife:sifao:filamento:"+s+":"+k;
    }
  }
  const p:number[]=[],rgb:number[]=[],ix:number[]=[];
  const nacre=new T.Color("#f9dcc8"),rosa=new T.Color("#b7748e");
  for(let i=0;i<=26;i++){
    const t=i/26, z=.326-t*.744, altura=.317*Math.sin(Math.PI*t)**.80*(.69+.31*Math.cos(t*6.2)**2);
    for(let j=0;j<=12;j++){
      const q=j/12, r=.018*Math.sin(q*Math.PI);
      p.push(.093*Math.sin(t*5.7)*q+r*Math.sin(t*85),.625+.035*Math.sin(t*4)+altura*q,z-.071*q*q);
      const c=nacre.clone().lerp(rosa,.38*q+.25*Math.sin(t*73-q*3)**2);
      rgb.push(c.r,c.g,c.b);
      if(i&&j){const k=i*13+j;ix.push(k-14,k-13,k,k-14,k,k-1);}
    }
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();mv.malha(g,"#fff5e7");
  mv.galho(creme,Array.from({length:14},(_,i)=>{
    const t=i/13;return [.093*Math.sin(t*5.7),.625+.035*Math.sin(t*4)+.317*Math.sin(t*Math.PI)**.80*(.69+.31*Math.cos(t*6.2)**2),.255-t*.744,.008];
  }),6);
}
