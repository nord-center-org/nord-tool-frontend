import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const ouro="#aa865a", esc="#474252", prata="#a9a9b3", borda="#d1bb92";
export function dedalDeCorda(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:dedal:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.367,.185]),m=bancadaMob(c),mc=bancadaMob(artic(c,"chave",[.009,.558,-.252]));

 const perfil=[[.221,.183],[.226,.222],[.199,.245],[.172,.489],[.149,.557],[.106,.594],[0,.612]].map(([r,y])=>new T.Vector2(r,y));
 const g=new T.LatheGeometry(perfil,48),p=g.getAttribute("position"),rgb:number[]=[];
 const c0=new T.Color("#745742"),c1=new T.Color("#d9ad81");
 for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),y=p.getY(i);const c=c0.clone().lerp(c1,.42+.24*Math.cos(a*3-y*4)**2+.20*Math.sin(a*17+y*38)**2);rgb.push(c.r,c.g,c.b);}
 g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));m.malha(g,"#f7e5d7").material.metalness=.25;
 const esfera=new T.IcosahedronGeometry(1,0);
 for(let j=0;j<5;j++)for(let k=0;k<15;k++){
   const a=(k+.5*(j%2))*Math.PI*2/15,y=.277+j*.051,r=.195-j*.005;
   if(k<=1||k>=14)continue;
   m.malha(esfera,j%2?"#775b4b":"#947561",[r*Math.sin(a),y,r*Math.cos(a)]).scale.set(.010,.012,.010);
 }
 const anel=m.malha(new T.TorusGeometry(.216,.017,7,35),borda,[0,.205,0]); anel.rotation.x=Math.PI/2;
 m.ovo(esc,[0,.367,.185],[.100,.064,.037],.04);
 for(const s of [-1,1]){
   m.olho(s*.049,.375,.217,.020,"#f4d5ad");
   const mp=bancadaMob(artic(c,"perna:"+s,[s*.070,.163,.020]));mp.galho(prata,[[s*.070,.163,.020,.040],[s*.122,.094,.031,.036],[s*.176,.046,.078,.027]],9);
   mp.ovo(esc,[s*.159,.044,.121],[.082,.043,.108]);
   const ma=bancadaMob(artic(c,"braco:"+s,[s*.162,.291,.019]));ma.galho(prata,[[s*.162,.291,.019,.035],[s*.236,.252,.038,.032],[s*.274,.307,.110,.023]],8);
   const r=ma.malha(new T.TorusGeometry(.043,.011,7,19),ouro,[s*.272,.329,.129]);r.rotation.y=s*.38;
   mc.galho(ouro,[[s*.019,.443,-.147,.022],[s*.088,.521,-.250,.019],[s*.118,.622,-.264,.015],[s*.067,.666,-.268,.013],[s*.024,.617,-.261,.013],[s*.060,.567,-.248,.015]],9);
 }
 mc.galho(prata,[[0,.448,-.141,.034],[.011,.513,-.231,.022],[.009,.558,-.252,.021]],8);
}
