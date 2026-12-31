import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
type V=[number,number,number];
const coral="#cb8f86", corpo="#39676a", perola="#e9bdae";
export function lesmaLeque(g0:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:lesma:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g0,"corpo",[0,.093,0]),m=bancadaMob(c),mh=bancadaMob(junta(c,"cabeca",[.005,.118,.364])),mt=bancadaMob(junta(c,"cauda",[.020,.081,-.503]));

  const pos:number[]=[],rgb:number[]=[],idx:number[]=[];
  const c0=new T.Color("#35605e"),c1=new T.Color("#d68e8a"),c2=new T.Color("#f6d4ae");
  // Manto contínuo com dobras junto ao substrato, não uma fileira de esferas.
  for(let i=0;i<=32;i++)for(let j=0;j<=32;j++){
    const u=i/32,v=j/32*2*Math.PI, b=Math.max(.002,Math.sin(Math.PI*(.035+.93*u)));
    const ond=.014*Math.sin(u*52+v*3)+.006*Math.cos(u*81-v*4);
    const x=Math.cos(v)*(.20*b+ond)+.059*Math.sin(u*Math.PI*1.23);
    const y=Math.max(.012,.093+Math.sin(v)*(.080*b+ond*.63));
    pos.push(x,y,-.523+.94*u);
    const c=c0.clone().lerp(c1,Math.max(0,Math.sin(v))**1.6*.69+.12*u).lerp(c2,Math.max(0,Math.sin(u*59+v*3))*.20);rgb.push(c.r,c.g,c.b);
    if(i&&j){const k=i*33+j;idx.push(k-34,k-33,k,k-34,k,k-1);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();m.malha(g,"#fff9ed").name="recife:lesma:manto";
  mh.ovo(corpo,[.005,.118,.364],[.130,.100,.162],-.24);
  for(const s of [-1,1]){
    mh.olho(.008+s*.052,.161,.492,.024,"#eee1bd");
    bancadaMob(junta(c,"antena:"+s,[s*.058,.163,.390])).galho(perola,[[s*.058,.163,.390,.025],[s*.086,.245,.429,.018],[s*.115,.277,.396,.011],[s*.123,.301,.375,.005]],8);
    for(let i=0;i<6;i++){
      const z=-.36+i*.107,x=s*(.10+.037*Math.sin(i*.5));
      const h=.17+.157*Math.sin((i+1)*Math.PI/8);
      const base:V=[x,.113,z],meio:V=[x+s*.110,.230,z-.025],ponta:V=[x+s*(.143+.04*Math.sin(i)),h,z-.108];
      const mf=bancadaMob(junta(c,"leque:"+s+":"+i,base));mf.folha(i%2?coral:"#dba197",base,meio,ponta,.046,perola);
      for(let j=1;j<4;j++){
        const t=j/4;
        mf.galho("#e3ad91",[[T.MathUtils.lerp(x,ponta[0],t),T.MathUtils.lerp(.113,h,t)+.020,z-.075*t,.005],[T.MathUtils.lerp(x,ponta[0],t)+s*.019,T.MathUtils.lerp(.113,h,t)+.034,z-.041-.069*t,.003]],5);
      }
    }
  }
  mt.ovo(corpo,[.020,.081,-.503],[.066,.068,.061],.14);
}
