import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
type V=[number,number,number];
const roxo="#655270", casca="#54425e", branca="#dabaaf";
function cogumelo(m:BancadaMob,p:V,t:number,rot:number){
  const stem=m.galho("#ad859d",[[p[0],p[1]-.035,p[2],t*.25],[p[0]+t*.2,p[1]+t*.54,p[2],t*.14],[p[0]+t*.29,p[1]+t*.89,p[2]-.02,t*.12]],7);
  stem.material.roughness=.86;
  const g=new T.LatheGeometry([new T.Vector2(.007,-.032),new T.Vector2(t*.60,-.025),new T.Vector2(t,-.017),new T.Vector2(t*.95,.014),new T.Vector2(t*.63,t*.46),new T.Vector2(t*.24,t*.67),new T.Vector2(.003,t*.70)],24);
  const o=m.malha(g,"#b888b1",[p[0]+t*.29,p[1]+t*.89,p[2]-.02]);o.rotation.z=rot;
  for(let i=0;i<11;i++){
    const a=i*Math.PI*2/11,x=o.position.x,z=o.position.z,y=o.position.y;
    m.galho("#e1b3b7",[[x,y-.034,z,.004],[x+Math.cos(a)*t*.54,y-.028,z+Math.sin(a)*t*.54,.004],[x+Math.cos(a)*t*.89,y-.017+rot*Math.cos(a)*t*.6,z+Math.sin(a)*t*.89,.002]],4);
  }
}
export function tatuCopas(root:T.Group){
 const junta=(pai:T.Group,n:string,p:V)=>{const j=new T.Group(),q=new T.Group();j.name="esporos:tatu:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(root,"corpo",[0,.391,-.055]),m=bancadaMob(c),head=junta(c,"cabeca",[0,.281,.382]),mh=bancadaMob(head);
  const perfil=[[.514,.244,.04,.046],[.43,.267,.134,.114],[.312,.337,.264,.218],[.124,.380,.314,.257],[-.055,.391,.342,.268],[-.250,.358,.306,.230],[-.427,.275,.245,.167],[-.545,.215,.147,.077],[-.595,.193,.049,.025]];
  const g=new T.BufferGeometry(),p:number[]=[],idx:number[]=[],rgb:number[]=[];
  const n=34,cor1=new T.Color(casca),cor2=new T.Color("#a5809d");
  perfil.forEach(([z,y,w,h],i)=>{
    for(let j=0;j<n;j++){
      const a=j/n*Math.PI*2,v=1+.04*Math.sin(j*2.31+3*i)+.022*Math.sin(a*8);
      p.push(Math.cos(a)*w*v,Math.max(.034,y+Math.sin(a)*h*v),z+.013*Math.sin(a*7+i));
      const c=cor1.clone().lerp(cor2,.26+.30*Math.max(0,Math.sin(a)*Math.cos(a*3+i*.77)));
      rgb.push(c.r,c.g,c.b);
      if(i){const k=i*n+j,u=i*n+(j+1)%n;idx.push(k-n,u-n,k,u-n,u,k);}
    }
  });
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();m.malha(g,"#e9daeb");
  mh.ovo(roxo,[0,.281,.382],[.185,.139,.204],.31);
  mh.ovo("#8b697c",[0,.226,.523],[.121,.076,.161],.30);
  mh.ovo("#392b3b",[0,.224,.663],[.052,.035,.035]);
  for(const s of [-1,1]){
    mh.olho(s*.123,.315,.496,.027,"#f0c285");
    bancadaMob(junta(head,"orelha:"+s,[s*.132,.336,.351])).folha("#79596f",[s*.132,.336,.351],[s*.187,.471,.300],[s*.221,.442,.260],.046,"#ac8597");
    for(let i=0;i<4;i++){
      const z=.17-i*.128,y=[.368,.385,.386,.359][i],w=[.312,.333,.339,.305][i],h=[.254,.268,.266,.240][i];
      const nervura:[number,number,number,number][]=[];
      for(let j=0;j<=8;j++){const a=Math.PI*.51-j*.244;
        nervura.push([s*Math.cos(a)*(w+.017),y+Math.sin(a)*(h+.017),z+.022*Math.cos(a*2),.015+.010*Math.sin(Math.PI*j/8)]);
      }
      m.galho(i%2?"#7a607d":"#a18094",nervura,7);
    }
    for(const z of [-.344,.177]){
      const k=z>0?"d":"t",p:V=[s*.201,.298,z],q:V=[s*.264,.185,z-.013],a=junta(c,"pata:"+s+":"+k,p),b=junta(a,"joelho:"+s+":"+k,q),mb=bancadaMob(b);
      bancadaMob(a).galho(roxo,[[...p,.083],[...q,.070]],9);mb.ovo(roxo,q,[.072,.072,.072]);mb.galho(roxo,[[...q,.070],[s*.244,.071,z+.037,.051],[s*.251,.040,z+.118,.032]],9);
      for(let j=-1;j<=1;j++)mb.galho(branca,[[s*.250+j*.020,.028,z+.101,.018],[s*.256+j*.028,.012,z+.172-.014*Math.abs(j),.007]],5);
    }
  }
  bancadaMob(junta(c,"cauda",[0,.203,-.567])).galho(casca,[[0,.203,-.567,.067],[.077,.127,-.631,.050],[.149,.071,-.731,.035],[.248,.059,-.768,.022],[.302,.070,-.748,.006]],8);
  for(const [i,p] of [[-.10,.580,-.234,.115,.19],[.061,.609,-.074,.145,-.14],[.185,.550,-.146,.095,-.33],[-.201,.516,-.079,.075,.30],[.013,.50,-.365,.065,.15]].entries())cogumelo(bancadaMob(junta(c,"copa:"+i,[p[0],p[1]-.035,p[2]])),[p[0],p[1],p[2]],p[3],p[4]);
}
