import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const pele="#645360",vinho="#553e56", marfim="#c8a7a3",chão="#40363e";
function armadura(m:BancadaMob,j:number){
  const p:number[]=[],ix:number[]=[],rgb:number[]=[],g=new T.BufferGeometry(),n=32,z0=-.35+j*.20;
  const velho=new T.Color("#6e4f74"),luz=new T.Color("#be899d");
  for(let i=0;i<=6;i++)for(let k=0;k<=n;k++){
    const u=i/6,a=(k/n*1.02-.51)*Math.PI,gomo=Math.sin(Math.PI*u),z=z0+(u-.3)*.218;
    const nZ=T.MathUtils.clamp((z+.014)/.605,-.99,.99), faixa=Math.sqrt(1-nZ*nZ);
    const r=(.35+.023*Math.sin(nZ*3))*faixa+.016+.018*gomo;
    const ht=(.298+.023*Math.cos(nZ*3))*faixa+.016+.023*gomo;
    p.push(Math.sin(a)*r,.552+Math.cos(a)*ht+Math.cos(a*7)*.005,z+.009*Math.sin(a*6)*u*u);
    const t=velho.clone().lerp(luz,.19+.29*u**3+.11*Math.cos(a*13+u*5)**2);
    rgb.push(t.r,t.g,t.b);
    if(i&&k){const b=i*(n+1)+k;ix.push(b-n-2,b-n-1,b,b-n-2,b,b-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#e6d4e5");
}
export function rinoAneis(root:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:rino:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(root,"corpo",[0,.552,-.014]),m=bancadaMob(c),cab=junta(c,"cabeca",[0,.503,.440]),mh=bancadaMob(cab);
  const g=new T.SphereGeometry(1,36,22),p=g.getAttribute("position");
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*(.35+.023*Math.sin(z*3)),.552+y*(.298+.023*Math.cos(z*3)),z*.605-.014);}
  g.computeVertexNormals();m.malha(g,pele);
  for(let j=0;j<4;j++)armadura(bancadaMob(junta(c,"anel:"+j,[0,.552,-.35+j*.2])),j);
  mh.ovo(pele,[0,.503,.440],[.278,.214,.284],.39);
  mh.ovo("#7f6873",[0,.365,.632],[.226,.145,.213],.27);
  mh.ovo(chão,[0,.346,.808],[.195,.074,.082],.11);
  mh.galho(marfim,[[0,.456,.749,.105],[0,.553,.779,.078],[.004,.687,.733,.042],[.022,.784,.646,.008]],13);
  mh.galho("#b593a4",[[0,.661,.572,.075],[.016,.751,.571,.056],[.032,.842,.524,.016]],10);
  for(const s of [-1,1]){
    mh.olho(s*.194,.503,.635,.038,"#e9c19e");
    mh.galho("#796071",[[s*.219,.687,.203,.046],[s*.305,.593,.244,.044],[s*.344,.492,.286,.043],[s*.348,.404,.285,.029]],8);
    bancadaMob(junta(cab,"orelha:"+s,[s*.124,.635,.401])).galho(pele,[[s*.124,.635,.401,.058],[s*.220,.729,.351,.048],[s*.271,.765,.346,.018]],8);
    bancadaMob(junta(cab,"orelhaPonta:"+s,[s*.124,.635,.401])).folha(vinho,[s*.183,.696,.355],[s*.276,.785,.329],[s*.291,.728,.313],.043,marfim);
    mh.ovo("#2e262d",[s*.092,.377,.870],[.047,.022,.013]);
    mh.galho(chão,[[s*.146,.288,.661,.013],[s*.119,.279,.791,.012],[s*.050,.275,.842,.009]],6);
    for(const z of [-.383,.294]){
      const k=z>0?"d":"t",p:[number,number,number]=[s*.228,.465,z],q:[number,number,number]=[s*.255,.273,z-.024],a=junta(c,"coxa:"+s+":"+k,p),b=junta(a,"joelho:"+s+":"+k,q),mb=bancadaMob(b),mp=bancadaMob(junta(b,"pe:"+s+":"+k,[s*.274,.060,z+.056]));
      bancadaMob(a).ovo(pele,p,[.14,.145,.14]);bancadaMob(a).galho(pele,[[...p,.134],[...q,.111]],10);mb.ovo(pele,q,[.121,.122,.121]);mb.galho(pele,[[...q,.111],[s*.279,.124,z-.002,.086],[s*.274,.060,z+.056,.077]],10);
      mp.ovo(chão,[s*.275,.047,z+.075],[.093,.046,.106]);
      for(let j=-1;j<=1;j++)mp.ovo("#aa908b",[s*.278+j*.044,.036,z+.163-Math.abs(j)*.020],[.022,.030,.024]);
    }
  }
  for(let j=0;j<7;j++){
    const x=.13*Math.sin(j*2.67),z=-.391+j*.081,y=.805+.039*Math.cos(j*.78),r=.047+.023*Math.cos(j*2.7);
    const mf=bancadaMob(junta(c,"cogumelo:"+j,[x,y-.025,z]));mf.galho("#b58b9b",[[x,y-.025,z,.020],[x+r*.16,y+.033,z-.009,.015],[x+r*.26,y+.063,z+.005,.013]],6);
    mf.ovo(j%2?"#b788ae":"#d29bb5",[x+r*.26,y+.064,z+.005],[r,r*.30,r*.75],.19);
  }
  bancadaMob(junta(c,"cauda",[0,.532,-.585])).galho(pele,[[0,.532,-.585,.042],[.064,.447,-.675,.026],[.103,.358,-.694,.014],[.144,.336,-.731,.005]],7);
}
