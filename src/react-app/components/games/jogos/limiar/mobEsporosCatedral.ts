import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const base="#57475e", vinho="#713e6d", brilho="#edafbd";
type V=[number,number,number];
function copa(m:BancadaMob,ponto:V,t:number,inclina:number,assinatura:number){
  const a=new T.Group(), col=new T.Color("#a2628d"),mancha=new T.Color("#5b3e64"),luz=new T.Color("#d9a4be");
  const o=m.ovo(base,ponto,[.060*t,.093*t,.061*t]);o.parent?.add(a);a.position.set(...ponto);a.rotation.z=inclina;
  const dados=[[.020,.315],[.171,.305],[.312,.220],[.399,.108],[.462,-.002],[.436,-.031],[.306,.001],[.142,.063],[.018,.070]],n=37,geo=new T.BufferGeometry(),p:number[]=[],rgb:number[]=[],idx:number[]=[];
  dados.forEach(([r,y],i)=>{
    for(let k=0;k<=n;k++){
      const b=k/n*Math.PI*2, onda=1+.061*Math.sin(b*5+assinatura)+.022*Math.sin(b*12+assinatura*i*.5);
      p.push(r*onda*Math.cos(b)*t,t*(y+r*.19*Math.cos(b*5+i*.12)),r*onda*Math.sin(b)*t*.89);
      const c=(i>5?luz:col).clone().lerp(mancha,.19+.27*Math.max(0,Math.sin(b*12+i*.8))+.23*Math.cos(b*3+assinatura)**2);
      rgb.push(c.r,c.g,c.b);
      if(i&&k){const l=i*(n+1)+k;idx.push(l-n-2,l-n-1,l,l-n-2,l,l-1);}
    }
  });
  geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setAttribute("color",new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();a.add(m.malha(geo,"#f5dbe7"));
  for(let i=0;i<17;i++){
    const b=i/17*2*Math.PI,pos=(r:number,y:number,w:number):[number,number,number,number]=>[Math.cos(b)*r*t,y*t,Math.sin(b)*r*t*.89,w*t];
    a.add(m.galho(i%2?"#c391ac":"#dfaec3",[pos(.111,.065,.012),pos(.256,.021,.014),pos(.379,-.016,.010),pos(.430,-.013,.003)],4));
  }
}
export function catedralAmbulante(g:T.Group){
 const junta=(pai:T.Group,n:string,p:V)=>{const j=new T.Group(),q=new T.Group();j.name="esporos:catedral:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.706,-.118]),torre=junta(c,"torre",[0,.706,-.118]),mt=bancadaMob(torre);
  mt.galho(base,[[0,.205,-.102,.256],[-.04,.466,-.109,.298],[.01,.706,-.118,.318],[.031,.925,-.087,.306],[.014,1.172,-.111,.250],[.023,1.452,-.161,.188],[.027,1.698,-.199,.114]],16);
  copa(bancadaMob(junta(torre,"copa:0",[.027,1.662,-.196])),[.027,1.662,-.196],1.10,.07,1);
  const estruturas:V[]=[[-.626,1.183,-.105],[.624,1.289,-.151],[-.408,1.443,-.280],[.434,1.510,-.276],[.011,1.181,.290]];
  estruturas.forEach(([x,y,z],i)=>{
    const ramo=junta(torre,"ramo:"+(i+1),[x*.20,y*.58,z*.27]),mr=bancadaMob(ramo);mr.galho(i%2?base:"#79546e",[[x*.20,y*.58,z*.27,.083],[x*.65,y*.81,z*.56,.078],[x*.88,y*.94,z*.70,.057],[x,y,z,.043]],10);
    copa(bancadaMob(junta(ramo,"copa:"+(i+1),[x,y,z])),[x,y,z],i<2?.71:(i===4?.48:.59),x*.38,i+4);
  });
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const z=.384-j*.348,x=s*(.392+.052*j),y=.48+j*.031;
      const p:V=[s*.167,.66,z*.59],q:V=[x,y,z-.081],a=junta(c,"raiz:"+s+":"+j,p),b=junta(a,"joelho:"+s+":"+j,q),ma=bancadaMob(a),mb=bancadaMob(b);
      ma.galho(base,[[...p,.112],[...q,.103]],9);mb.malha(new T.SphereGeometry(1,8,6),base,q).scale.set(.107,.105,.107);mb.galho(base,[[...q,.103],[x+s*.109,.238,z+.005,.081],[x+s*.154,.069,z+.083,.048],[x+s*.217,.025,z+.147,.021]],9);
      for(const k of [-1,1])mb.galho("#a88397",[[x+s*.147,.073,z+.075,.022],[x+s*.189,.028,z+.129+k*.074,.014],[x+s*.240,.012,z+.163+k*.091,.005]],6);
      ma.galho("#ac7694",[[s*.204,.657,z*.62,.016],[x,y+.073,z-.041,.020]],5);mb.galho("#ac7694",[[x,y+.073,z-.041,.020],[x+s*.118,.254,z+.061,.017],[x+s*.151,.092,z+.108,.010]],5);
    }
    mt.galho(vinho,[[s*.083,.972,.130,.055],[s*.178,.895,.194,.067],[s*.219,.797,.203,.057],[s*.190,.724,.196,.039]],10);
    mt.olho(s*.105,.824,.210,.053,"#ffd1a3");
    mt.galho(brilho,[[s*.051,.529,.177,.015],[s*.119,.470,.201,.014],[s*.161,.375,.179,.010],[s*.207,.294,.147,.006]],6);
  }
  mt.ovo("#3e3144",[.009,.603,.184],[.135,.077,.050],.01);
  mt.galho("#b8859a",[[-.106,.621,.216,.027],[.005,.572,.227,.030],[.112,.624,.214,.024]],8);
}
