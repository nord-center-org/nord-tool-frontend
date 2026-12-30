import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const casca="#655e45",caule="#484c37",creme="#c8c29a";
function noz(m:BancadaMob,s:number){
  const g=new T.BufferGeometry(),p:number[]=[],ix:number[]=[],rgb:number[]=[],n=30,L=18;
  const castanho=new T.Color("#846f4e"),verde=new T.Color("#4c6859"),ouro=new T.Color("#bd9c64");
  for(let i=0;i<=L;i++)for(let j=0;j<=n;j++){
    const u=i/L,a=(j/n-.5)*3.00,r=(.030+.272*Math.sin(Math.PI*u**.81)**.84);
    const res=r*(1+.059*Math.sin(a*11+s*u*6)+.023*Math.cos(a*25+s*u*18));
    p.push(s*(.012+Math.cos(a)*res+s*.032*u),.201+u*.564+.051*Math.sin(a*2.2)*r,Math.sin(a)*(r*.85)-.056+.059*u*u);
    const c=castanho.clone().lerp(verde,.23+.25*Math.sin(a*6+u*9)**2).lerp(ouro,Math.max(0,Math.cos(a*13+s*u*4))*.28+u*.17);
    rgb.push(c.r,c.g,c.b);
    if(i&&j){const l=i*(n+1)+j;ix.push(l-n-2,l-n-1,l,l-n-2,l,l-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#e6e1c3");
}
export function sementePeregrina(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:semente:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.438,-.033]),m=bancadaMob(c);
  m.ovo(caule,[0,.438,-.033],[.221,.252,.190]);m.gema("#dece85",[0,.474,.151],[.049,.065,.032]).name="bosque:semente:nucleo";
  for(const s of [-1,1]){
    const shell=bancadaMob(junta(c,"casca:"+s,[s*.012,.225,.034]));noz(shell,s);
    shell.galho("#b59d73",[[s*.031,.225,.034,.018],[s*.036,.403,.174,.021],[s*.041,.562,.184,.014],[s*.005,.728,.074,.008]],6);
    shell.olho(s*.091,.525,.183,.033,"#e9d185");
    shell.galho(creme,[[s*.086,.482,.193,.006],[s*.049,.453,.199,.007],[s*.006,.444,.204,.005]],5);
    for(let i=0;i<2;i++){
      const x=s*(.133+i*.068),z=.094-i*.25;
      const a=junta(c,"raiz:"+s+":"+i,[s*.094,.299,z]),b=junta(a,"joelho:"+s+":"+i,[x,.186,z-.056]),mb=bancadaMob(b);
      bancadaMob(a).galho(casca,[[s*.094,.299,z,.062],[x,.186,z-.056,.043]],8);mb.galho(casca,[[x,.186,z-.056,.043],[x+s*.025,.060,z+.005,.030],[x+s*.078,.021,z+.052,.015]],8);
      for(const d of [-1,1])mb.galho("#a6946d",[[x+s*.061,.025,z+.034,.012],[x+s*.101,.013,z+.065+d*.034,.007],[x+s*.132,.008,z+.074+d*.045,.002]],5);
    }
  }
  const stem=junta(c,"broto",[0,.716,-.033]),ms=bancadaMob(stem);ms.galho("#596747",[[0,.716,-.033,.031],[-.027,.790,-.046,.025],[-.058,.882,-.014,.018],[-.057,.932,.061,.007]],8);
  bancadaMob(junta(stem,"folha:0",[-.044,.820,-.040])).folha("#75977e",[-.044,.820,-.040],[-.159,.874,-.078],[-.254,.858,-.070],.065,"#a6b384");
  bancadaMob(junta(stem,"folha:1",[-.056,.862,-.021])).folha("#8ca383",[-.056,.862,-.021],[.035,.953,.002],[.179,.997,.061],.063,"#bec89a");
  bancadaMob(junta(stem,"folha:2",[-.043,.833,-.045])).folha("#526d61",[-.043,.833,-.045],[.031,.917,-.058],[.098,.955,-.135],.052,"#9da981");
}
