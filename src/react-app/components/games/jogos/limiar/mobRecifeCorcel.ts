import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const cobre="#ba816d", esmeralda="#47797b", escuro="#35445c", gelo="#cfbebd";
export function corcelDasMares(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:corcel:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,.802,-.217]),m=bancadaMob(c),h=artic(c,"cabeca",[.002,1.113,-.038]),mh=bancadaMob(h);

  const curva=new T.CatmullRomCurve3(Array.from({length:16},(_,i)=>{
    const t=i/15,a=-.08+t*5.1,r=.268*(1-t)**.63+.013;
    return new T.Vector3(-.082*t,.597-Math.sin(a)*r-t*.151,.035-r*Math.cos(a)+.169*t);
  }));
  const n=63,f=curva.computeFrenetFrames(n,false),p:number[]=[],rgb:number[]=[],ix:number[]=[];
  const c0=new T.Color(esmeralda),c1=new T.Color(cobre);
  for(let i=0;i<=n;i++)for(let j=0;j<=10;j++){
    const t=i/n,a=j*Math.PI/5,r=.106*(1-t)**1.04+.004,fr=r*(1+.10*Math.cos(i*Math.PI/2));
    const v=curva.getPointAt(t).addScaledVector(f.normals[i],fr*Math.cos(a)).addScaledVector(f.binormals[i],fr*.93*Math.sin(a));
    const c=c0.clone().lerp(c1,.19+.34*Math.cos(i*Math.PI/2)**2+.19*Math.sin(a*3)**2);p.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
    if(i&&j){const k=i*11+j;ix.push(k-12,k-11,k,k-12,k,k-1);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#f7e7db").name="recife:corcel:cauda";
  m.galho(escuro,[[0,.591,-.212,.111],[0,.802,-.217,.128],[-.012,1.016,-.148,.091],[.002,1.113,-.038,.077]],10);
  m.ovo(esmeralda,[.001,.782,-.132],[.137,.203,.144],-.20);
  mh.ovo(esmeralda,[.018,1.098,-.009],[.109,.091,.141],.26);
  mh.galho(cobre,[[.024,1.099,.054,.066],[.042,1.053,.176,.038],[.047,1.038,.251,.028]],10);
  mh.ovo(escuro,[.047,1.039,.275],[.031,.029,.013]);
  for(const s of [-1,1]){
    mh.olho(.016+s*.082,1.125,.080,.027,"#f0ca98");
    mh.galho(gelo,[[.017+s*.080,1.143,.103,.014],[.009+s*.099,1.167,.036,.017],[.008+s*.101,1.123,-.033,.014]],7);
    for(let i=0;i<5;i++){
      const y=.650+i*.062,z=-.063+.024*i;
      m.galho(cobre,[[s*.023,y,z+.028,.015],[s*.098,y+.018,z,.019],[s*.112,y+.042,z-.109,.014]],8);
    }
    bancadaMob(artic(c,"nadadeira:"+s,[s*.090,.883,-.137])).folha("#b59198",[s*.090,.883,-.137],[s*.213,.997,-.183],[s*.210,.818,-.323],.067,gelo);
  }
  for(let i=0;i<6;i++){
    const y=.758+i*.071,z=-.276+.037*i;
    bancadaMob(artic(c,"crista:"+i,[0,y,z])).folha(i%2?cobre:"#936578",[0,y,z],[.019,y+.153,z-.135],[.033,y+.092,z-.159+i*.010],.041,gelo);
  }
}
