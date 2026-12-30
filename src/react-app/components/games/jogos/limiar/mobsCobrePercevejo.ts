import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
import {corda,ferro,verde} from "./mobsCobreFormas.ts";

function élitro(m:BancadaMob,s:number){
 const g=new T.BufferGeometry(),pos:number[]=[],idx:number[]=[],rgb:number[]=[];
 const l=20,c=14;
 const núcleo=new T.Color("#a36542"),canto=new T.Color("#43685b"),pó=new T.Color("#c99b69"),fundo=new T.Color("#3d302c");
 for(let i=0;i<=l;i++){
   const u=i/l,z=.471-u*1.085;
   const largura=.037+.422*Math.sin(Math.PI*u**.56)**.79+.044*Math.sin(Math.PI*u*3.02);
   for(let j=0;j<=c;j++){
     const v=j/c;
     const x=s*(.011+largura*v),y=.397+.198*Math.sin(Math.PI*u)**.71*(1-v*v*.92)+.047*(1-u);
     const veio=.012*Math.sin(z*25+x*8)+.009*Math.sin(z*37-x*18)+.007*Math.cos(u*18+v*26);
     pos.push(x,y+veio,z+.027*v*Math.sin(u*11));
     const pátina=T.MathUtils.clamp(v**2.3*.69+.43*Math.max(0,Math.sin(v*14+u*16-1))*Math.max(0,Math.cos(u*23-v*6)),0,.95);
     const póNaCrista=.14+.17*Math.sin(u*23+v*17)+veio*2;
     const tom=núcleo.clone().lerp(canto,pátina).lerp(pó,Math.max(0,póNaCrista));
     tom.lerp(fundo,Math.max(0,Math.cos(u*88+v*51))*.10);
     rgb.push(tom.r,tom.g,tom.b);
     if(i&&j){
       const a=i*(c+1)+j,n=a-c-1;idx.push(n-1,n,a,n-1,a,a-1);
     }
   }
 }
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
 const o=m.malha(g,"#fff2db");o.material.metalness=.19;o.material.roughness=.55;
}
export function percevejo(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cobre:percevejo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.286,-.063]),m=bancadaMob(c);m.ovo("#343735",[0,.286,-.063],[.419,.244,.53]);m.ovo("#445b50",[0,.320,.352],[.257,.181,.262]);const h=junta(c,"cabeca",[0,.319,.38]),b=bancadaMob(h);b.ovo("#313b36",[0,.319,.533],[.193,.138,.165]);
 for(const s of [-1,1]){
   const a=bancadaMob(junta(c,"elitro:"+s,[s*.011,.457,.452]));élitro(a,s);
   for(let i=0;i<5;i++){const z=.205-i*.126,k=1-.12*Math.abs(i-2);a.galho("#746250",[[s*.381*k,.369,z,.010],[s*.408*k,.285,z,.010],[s*.359*k,.158,z,.007],[s*.236*k,.075,z,.003]],5);}
   a.galho(verde,[[s*.065,.455,.458,.024],[s*.293,.46,.308,.024],[s*.463,.438,.062,.031],[s*.361,.411,-.359,.027],[s*.038,.407,-.609,.013]],8);a.galho(corda,[[s*.027,.492,.317,.009],[s*.135,.565,.144,.011],[s*.250,.499,-.142,.008],[s*.27,.426,-.389,.004]],5);
   b.ovo("#433126",[s*.136,.377,.625],[.049,.043,.032]);b.ovo("#b58159",[s*.157,.378,.638],[.026,.026,.023]);b.ovo("#aa8a6e",[s*.163,.394,.649],[.007,.007,.007]);
   bancadaMob(junta(h,"antena:"+s,[s*.096,.412,.615])).galho(ferro,[[s*.096,.412,.615,.025],[s*.188,.549,.692,.021],[s*.301,.633,.816,.016],[s*.364,.616,.928,.006]],7);
   for(let j=0;j<3;j++){const z=.27-j*.263,k=j*.045,n=s+":"+j,perna=junta(c,"perna:"+n,[s*.307,.284,z]),p=bancadaMob(perna);p.ovo("#926444",[s*.307,.284,z],[.091,.073,.089]);p.galho("#7a5c45",[[s*.347,.28,z,.069],[s*(.520+k),.303,z-.11,.064],[s*(.622+k),.212,z-.03,.047]],8);
     const joelho=junta(perna,"joelho:"+n,[s*(.622+k),.210,z-.03]),q=bancadaMob(joelho);q.ovo(ferro,[s*(.620+k),.213,z-.035],[.061,.061,.065]);q.galho("#465b50",[[s*(.622+k),.210,z-.03,.047],[s*(.730+k),.085,z+.082,.031],[s*(.775+k),.015,z+.138,.012]],7);for(const t of [-1,1])q.galho(corda,[[s*(.766+k),.022,z+.13,.014],[s*(.817+k),.012,z+.176+t*.036,.004]],5);}
 }
 m.galho("#4a4235",[[0,.457,.452,.014],[0,.584,.041,.014],[0,.517,-.298,.013],[0,.406,-.609,.011]],6);
}
