import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {aroCobre,corda,ferro,placaCobre,verde,type P} from "./mobsCobreFormas.ts";

const rochosa="#605c56", fratura="#393b37", cobreForjado="#a3684a", madeiraEscura="#584037";
function chapa(m:BancadaMob,p:P,s:P,c:string,rx=0,ry=0,rz=0,raio=.04){
 const a=m.malha(new RoundedBoxGeometry(...s,2,raio),c,p);a.rotation.set(rx,ry,rz);return a;
}
function nervura(m:BancadaMob,p:P,q:P,r:number,c:string){
 const a=new T.Vector3(...p),b=new T.Vector3(...q);
 const obj=m.malha(new T.CylinderGeometry(r*.93,r,a.distanceTo(b),7),c,a.clone().lerp(b,.5).toArray());
 obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
 return obj;
}
function rochaBatida(m:BancadaMob,p:P,s:P,grau:number,seed:number){
 const raw=new T.IcosahedronGeometry(1,2);
 const a=raw.getAttribute("position");const rgb:number[]=[];
 const seco=new T.Color("#a28e76"), escuro=new T.Color("#564e45"), oxido=new T.Color("#587566");
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   const t=Math.sin(13*x+10*y+7*z+seed)*.066+Math.cos(21*x-16*z+9*y+seed)*.046;
   a.setXYZ(i,T.MathUtils.clamp(x*(1+t),-.87,.89),y*(1+t)+.076*Math.sin(x*7+z+seed),T.MathUtils.clamp(z*(1+t),-.84,.89));
   const veio=.48+.30*Math.sin(y*17+x*4-z*5+seed)+.18*Math.sin(33*y+x*7);
   const c=escuro.clone().lerp(seco,T.MathUtils.clamp(veio+t*2,0,1));
   if(z+x*.40>.43)c.lerp(oxido,(.34+.22*Math.cos(x*8+z*14))*(1-.3*Math.abs(y)));
   rgb.push(c.r,c.g,c.b);
 }
 raw.setAttribute("color",new T.Float32BufferAttribute(rgb,3));raw.computeVertexNormals();
 const obj=m.malha(raw,"#fff8ec",p);obj.scale.set(...s);obj.rotation.set(grau*.21,.34+seed*.11,grau);
 return obj;
}
function parafuso(m:BancadaMob,[x,y,z]:P,r=.034){
 const o=m.malha(new T.CylinderGeometry(r*.84,r,.033,6),cobreForjado,[x,y,z]);o.rotation.x=Math.PI/2;
 nervura(m,[x-r*.43,y-r*.14,z+.018],[x+r*.43,y+r*.14,z+.018],r*.13,fratura);
}
function tabuaVelha(m:BancadaMob,[x,y,z]:P,w:number,h:number,i:number){
 chapa(m,[x,y,z],[w,h,.090],i%2?"#885e47":madeiraEscura,0,.062*Math.sin(i),.049*Math.sin(i*3),.017);
 for(let j=1;j<=2;j++){
   const u=x+(j-1.5)*w*.27;
   m.galho(j===1?"#614435":"#926b4b",[[u,y-h*.43,z+.046,.004],[u+.016,y-h*.12,z+.047,.006],[u-.013,y+h*.13,z+.046,.004],[u+.010,y+h*.45,z+.044,.002]],5);
 }
}
function gradeDoElevador(m:BancadaMob){
 const z=.583;
 chapa(m,[0,1.463,z-.147],[.891,.875,.265],ferro,.034,0,-.035,.067);
 chapa(m,[0,1.443,z+.009],[.74,.678,.077],fratura,0,0,-.012);
 // A lanterna fica recuada atrás da porta; não há uma esfera lisa ocupando o vão.
 chapa(m,[-.11,1.414,z+.055],[.228,.36,.114],"#191e1c",0,0,-.09);
 m.ovo("#d4ad56",[-.113,1.419,z+.125],[.037,.114,.037],0,true);
 for(const s of [-1,1]){
   tabuaVelha(m,[s*.449,1.481,z+.085],.106,.91,s+2);
   for(const y of [1.091,1.888])parafuso(m,[s*.439,y,z+.165],.037);
 }
 for(const y of [1.029,1.906]){
   chapa(m,[0,y,z+.111],[.949,.129,.153],cobreForjado,0,0,-.031,.028);
   for(let j=0;j<4;j++)parafuso(m,[(j-1.5)*.228,y+(1.5-j)*.012,z+.195],.031);
 }
 for(let i=0;i<5;i++){
   const x=(i-2)*.147;
   nervura(m,[x-.018,1.109,z+.159],[x+.020,1.827,z+.159],.024,i%2?"#696457":ferro);
 }
 nervura(m,[-.413,1.152,z+.177],[.420,1.783,z+.177],.023,"#9b7658");
 chapa(m,[.397,1.475,z+.204],[.100,.148,.052],verde,0,0,-.07,.022);
}
export function tita(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="cobre:tita:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.911,-.154]),m=bancadaMob(c);

 rochaBatida(m,[0,1.253,-.139],[.788,.661,.488],-.060,1);
 rochaBatida(m,[-.047,1.725,-.101],[.817,.393,.53],-.079,2.8);
 rochaBatida(m,[.040,.857,-.126],[.505,.303,.384],.122,4.1);
 const pes=[{s:-1,x:-.55,y:.139,z:.260,joelho:[-.50,.510,.122] as P},{s:1,x:.493,y:.154,z:-.056,joelho:[.429,.576,-.149] as P}];
 for(const {s,x,y,z,joelho} of pes){
   const cx=junta(c,"coxa:"+s,[s*.306,.911,-.154]),jo=junta(cx,"joelho:"+s,joelho),pf=junta(jo,"pe:"+s,[x,y+.112,z-.08]),mc=bancadaMob(cx),mj=bancadaMob(jo),mp=bancadaMob(pf);
   mc.galho(fratura,[[s*.306,.911,-.154,.197],[...joelho,.172]],10);mj.galho(fratura,[[...joelho,.172],[x,y+.112,z-.08,.158]],10);
   rochaBatida(mc,[s*.357,.759,s*.045-.12],[.219,.270,.206],s*.20,s+5);
   rochaBatida(mj,joelho,[.213,.181,.207],s*.12,s+7);
   rochaBatida(mp,[x,y,z],[.263,.161,.314],s*.074,s+9);
   chapa(mp,[x,.069,z+.047],[.454,.138,.521],ferro,.042,s*.064,0,.050);
   for(const j of [-1,0,1])parafuso(mp,[x+j*.141,.130,z+.281],.028);
   placaCobre(mp,[x,y+.216,z+.014],[.211,.195,.168],-.11,s*.19,6);
 }
 const mCorpo=c;
 const bracos=[{s:-1,a:[-.61,1.790,-.054] as P,b:[-1.015,1.278,.096] as P,c:[-1.107,.896,.302] as P},{s:1,a:[.627,1.661,-.081] as P,b:[.983,1.386,-.256] as P,c:[1.102,.997,-.031] as P}];
 for(const {s,a,b,c} of bracos){
   const om=junta(mCorpo,"ombro:"+s,a),cot=junta(om,"cotovelo:"+s,b),ma=bancadaMob(om),mb=bancadaMob(cot),punho=bancadaMob(junta(cot,"punho:"+s,c));
   ma.galho(fratura,[[...a,.224],[...b,.183]],10);mb.galho(fratura,[[...b,.183],[...c,.140]],10);
   rochaBatida(ma,a,[.358,.301,.291],s*.38,4+s);
   const i=new T.Vector3(...a).lerp(new T.Vector3(...b),.54).toArray() as P;
   rochaBatida(ma,i,[.219,.312,.235],s*.45,12+s);
   rochaBatida(mb,b,[.240,.216,.223],s*.38,10+s);
   const ante=new T.Vector3(...b).lerp(new T.Vector3(...c),.48).toArray() as P;
   rochaBatida(mb,ante,[.192,.262,.199],s*.18,8+s);
   rochaBatida(punho,c,[.189,.167,.168],s*.37,13+s);
   for(let j=0;j<3;j++){
     const x=c[0]+s*(-.12+j*.10);
     punho.galho(rochosa,[[x,c[1]-.055,c[2]+.017,.056],[x+s*.020,c[1]-.182,c[2]+.071+j*.015,.049],[x+s*.016,c[1]-.237+j*.019,c[2]+.119,.026]],7);
   }
   placaCobre(ma,[a[0]+s*.060,a[1]+.128,a[2]+.041],[.315,.234,.36],.13,s*.41,7);
   chapa(ma,[s*.758,1.992-.117*s,-.358],[.297,.514,.375],ferro,-.17,0,s*.141,.06);
   for(let j=0;j<3;j++)tabuaVelha(ma,[s*.760+(j-1)*.09,2.01-.117*s,-.161],.086,.44,j);
   for(let j=0;j<5;j++){
     const h=2.265-.118*s-j*.093;
     aroCobre(ma,[s*(.688+j*.021),h,-.137+j*.069],.055,.015,s<0?cobreForjado:ferro,0,(j%2)*Math.PI/2);
   }
 }
 const elev=bancadaMob(junta(c,"elevador",[0,1.463,.583]));gradeDoElevador(elev);
 const mh=bancadaMob(junta(c,"cabeca",[-.066,2.091,-.080]));

 rochaBatida(mh,[-.066,2.091,-.080],[.333,.362,.313],-.177,15);
 chapa(mh,[-.064,2.087,.208],[.513,.195,.149],fratura,.10,.072,-.111,.035);
 for(const s of [-1,1]){
   const x=-.063+s*.125,y=2.100-s*.017;
   chapa(mh,[x,y,.289],[.156,.042,.030],"#111d19",0,.10,-.153,.013);
   const luz=mh.ovo("#bad292",[x,y,.309],[.047,.011,.009],0,true);luz.rotation.z=-.153;luz.name="cobre:tita:olho:"+s;
   parafuso(mh,[-.062+s*.233,2.072-s*.020,.303],.027);
   nervura(m,[s*.399,1.780,-.214],[s*.250,2.097,-.239],.062,corda);
 }
 placaCobre(mh,[-.085,2.316,.066],[.275,.128,.284],.412,-.134,7);
}
