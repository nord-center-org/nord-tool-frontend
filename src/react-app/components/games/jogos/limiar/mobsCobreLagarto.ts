import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {cobre,corda,ferro,osso,pele,type P} from "./mobsCobreFormas.ts";

function peleSalpicada(m:BancadaMob,p:P,escala:P,tom:string,claro:string,ang=0,crista=false){
 const g=new T.SphereGeometry(1,40,27),a=g.getAttribute("position"),rgb:number[]=[];
 const d=new T.Color(tom),v=new T.Color(claro),barriga=new T.Color("#b7a780");
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   const az=Math.atan2(x,y),faixa=Math.floor((z+1)*9),malha=Math.cos(az*13+faixa*.62)*Math.sin((z+1)*27);
   const escama=.020*Math.max(0,malha)**2+.015*Math.cos(x*28+z*27)*Math.cos(y*37-z*29);
   a.setXYZ(i,escala[0]*x*(1+escama)*(1-.10*z),escala[1]*y*(1+escama)+.023*z,escala[2]*z);
   const c=d.clone().lerp(v,T.MathUtils.clamp(.20+.23*malha+.19*Math.cos(az*5-z*10),0,1));
   if(y<-.21)c.lerp(barriga,Math.min(.69,(-y-.21)*.91));
   if(crista&&y>.43)c.lerp(new T.Color("#a79770"),(.5+.5*Math.sin(z*28+az*1.7))**4 * (y-.43)*.61);
   rgb.push(c.r,c.g,c.b);
 }
 g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
 const o=m.malha(g,"#f4eadc",p);o.rotation.x=ang;return o;
}
function olhoVertical(m:BancadaMob,x:number,y:number,z:number,s:number){
 m.ovo("#3b5044",[x,y,z],[.086,.078,.061]);
 const iris=m.ovo("#c9ac62",[x+s*.048,y+.007,z+.037],[.035,.054,.040],.08);
 iris.rotation.y=s*.41;
 m.ovo("#272c27",[x+s*.060,y+.008,z+.061],[.011,.044,.009],.05);
 m.ovo(osso,[x+s*.045,y+.031,z+.069],[.013,.011,.006]);
}
export function lagartoLaje(g:T.Group){
 const junta=(pai:T.Group,n:string,p:P)=>{const j=new T.Group(),q=new T.Group();j.name="cobre:lagarto:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.244,-.106]),m=bancadaMob(c);peleSalpicada(m,[0,.244,-.106],[.352,.203,.586],"#38554c","#8fa584",.077,true);const cab=junta(c,"cabeca",[0,.256,.30]),h=bancadaMob(cab);peleSalpicada(h,[0,.256,.457],[.278,.151,.299],"#405b4c","#8ea183",.25);
 const tail=m.galho("#d9e5c6",[[0,.251,-.574,.166],[-.147,.205,-.814,.145],[-.371,.132,-1.054,.103],[-.619,.109,-1.238,.059],[-.821,.133,-1.213,.016]],12);tail.name="cobre:lagarto:cauda";const pos=tail.geometry.getAttribute("position"),tons:number[]=[],c1=new T.Color("#42695a"),c2=new T.Color("#9c9470");for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),faixa=.20+.34*(.5+.5*Math.sin(x*37+z*18))**2+.1*Math.cos(y*44+z*29),c=c1.clone().lerp(c2,T.MathUtils.clamp(faixa,0,1));tons.push(c.r,c.g,c.b);}tail.geometry.setAttribute("color",new T.Float32BufferAttribute(tons,3));
 for(const s of [-1,1]){
   olhoVertical(h,s*.174,.311,.577,s);h.ovo("#333c30",[s*.088,.273,.720],[.029,.017,.022]);h.galho("#3e4636",[[s*.225,.237,.579,.012],[s*.150,.213,.709,.014],[s*.039,.207,.750,.006]],7);
   for(const z of [-.49,.215]){const traseira=z<0,x=s*(traseira?.621:.566),n=s+":"+z,perna=junta(c,"perna:"+n,[s*.226,.285,z]),a=bancadaMob(perna);a.galho("#637f67",[[s*.226,.285,z,.106],[s*.439,.220,z-.137,.099]],11);a.galho("#ab9670",[[s*.311,.196,z+.013,.059],[s*.442,.125,z-.074,.047]],9);
     const j=junta(perna,"joelho:"+n,[s*.439,.220,z-.137]),k=bancadaMob(j);k.galho("#637f67",[[s*.439,.220,z-.137,.099],[x,.097,z+.065,.071]],11);k.galho("#ab9670",[[s*.442,.125,z-.074,.048],[x,.082,z+.077,.044]],9);
     const pe=junta(j,"pe:"+n,[x,.080,z+.093]);bancadaMob(pe).ovo(pele,[x,.080,z+.093],[.083,.055,.123],.115);
     for(let i=0;i<5;i++){const a=(i-1.7)*.40,l=.185-.015*Math.abs(i-2),p:P=[x+s*l*Math.cos(a),.029,z+.136+l*Math.sin(a)],q:P=[(x+p[0])*.5,.059,(z+.092+p[2])*.5-.017],root:P=[x+s*.031,.075,z+.100+(i-2)*.026],t=bancadaMob(junta(pe,"dedo:"+n+":"+i,root));t.galho(i===2?corda:"#927e62",[[...root,.031],[...q,.022],[...p,.015]],6);const disco=t.ovo(osso,p,[.046,.020,.033]);disco.rotation.y=-s*a;for(let r=0;r<2;r++)t.galho(cobre,[[p[0]-.021,p[1]+.014,p[2]-.011+r*.018,.004],[p[0]+.020,p[1]+.015,p[2]-.011+r*.018,.003]],5);}
   }
 }h.ovo(ferro,[0,.220,.747],[.059,.021,.021]);
}
