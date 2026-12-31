import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
function campanula(m:BancadaMob){
  const p:number[]=[],ix:number[]=[],rgb:number[]=[],g=new T.BufferGeometry();
  const col1=new T.Color("#ad7baf"),col2=new T.Color("#e1acc9"),col3=new T.Color("#63476b");
  const níveis=[[.04,1.192],[.19,1.156],[.33,1.064],[.43,.951],[.49,.848],[.47,.752],[.435,.746],[.326,.809],[.185,.881],[.045,.894]],n=44;
  níveis.forEach(([r,y],i)=>{
    for(let j=0;j<=n;j++){
      const a=j/n*Math.PI*2,k=Math.sin(a*11+.42)*.042*(i>2?1:.15),v=r*(1+.061*Math.cos(a*5)+k);
      p.push(Math.cos(a)*v,y+(i>2?.046*Math.cos(a*6+i*.11):.008*Math.sin(a*5)),Math.sin(a)*v*.87);
      const c=(i>5?col3.clone():col1.clone()).lerp(col2,.21+.38*Math.max(0,Math.cos(a*11+i*.29))).multiplyScalar(i===5?1.15:1);
      rgb.push(c.r,c.g,c.b);
      if(i&&j){const k=i*(n+1)+j;ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1);}
    }
  });
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();
  m.malha(g,"#f1d9e8").material.roughness=.63;
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11,f=(r:number,y:number,t:number):[number,number,number,number]=>[Math.cos(a)*r,y+.029*Math.cos(a*6),Math.sin(a)*r*.86,t];
    m.galho(i%2?"#b787b1":"#d3a4bd",[f(.17,.857,.012),f(.278,.829,.017),f(.371,.779,.015),f(.436,.753,.007)],5);
  }
}
export function velaEstalada(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:vela:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.802,.005]),m=bancadaMob(c),cap=junta(c,"copa",[0,.894,0]);
  campanula(bancadaMob(cap));
  m.ovo("#764d7b",[0,.802,.005],[.222,.197,.223],.10);
  m.ovo("#985d8f",[0,.690,.089],[.153,.124,.178],.10);
  for(const s of [-1,1])m.olho(s*.083,.700,.230,.027,"#ffd690");
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,q=(r:number,y:number,t:number,v:number):[number,number,number,number]=>[Math.cos(a+v)*r,y,Math.sin(a+v)*r,t];
    const base=q(.18,.739,.027,0),meio=q(.301,.522,.021,.28),t=junta(c,"tentaculo:"+i,[base[0],base[1],base[2]]),e=junta(t,"ponta:"+i,[meio[0],meio[1],meio[2]]),me=bancadaMob(e);
    bancadaMob(t).galho(i%2?"#9b709f":"#75527e",[base,q(.225,.627,.025,.15),meio],7);me.galho(i%2?"#9b709f":"#75527e",[meio,q(.270,.409+.032*Math.cos(i),.014,.35),q(.232,.312+.033*Math.sin(i*2),.005,.72)],7);
    const f=q(.270,.409+.032*Math.cos(i),0,.35);
    me.ovo(i%2?"#d39ab8":"#a076a8",[f[0],f[1],f[2]],[.028,.034,.024]);
  }
  m.gema("#f6b2dc",[0,.658,.189],[.034,.040,.028]).name="esporos:vela:nucleo";m.galho("#e3b9b0",[[0,.696,.222,.016],[.015,.662,.244,.023],[.010,.614,.266,.016],[.005,.598,.269,.009]],6);
}
