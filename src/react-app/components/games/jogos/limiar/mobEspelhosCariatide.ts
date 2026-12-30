import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function cariatideDoBalco(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:cariatide:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.19,-.07]),m=bancadaMob(c),mb=bancadaMob(artic(c,"base",[0,.164,-.07])),t=artic(c,"torso",[.10,1.35,-.067]),mt=bancadaMob(t),h=artic(t,"cabeca",[.104,1.677,-.044]),mh=bancadaMob(h),br=artic(t,"braco:1",[.227,1.61,-.06]),md=bancadaMob(br),me=bancadaMob(artic(t,"braco:-1",[-.049,1.59,-.035])),capitel=artic(br,"capitel",[.265,2.014,.009]),mc=bancadaMob(capitel);

  const marmore="#bfb6bd", pedra="#79728a", dourado="#ae864c", veio="#75627d";
  const base=new T.CylinderGeometry(.30,.38,.15,10);
  mb.malha(base,pedra,[0,.075,-.07]);
  mb.malha(new T.CylinderGeometry(.282,.31,.057,10),marmore,[0,.164,-.07]);
  const forma=(a:number,h:number)=> {
    const roda=.16+.14*(1-h)**.8 + .034*Math.cos(9*a+h*3)*Math.sin(Math.PI*(.25+h*.75));
    return [Math.cos(a)*roda+.10*h*h,.19+1.16*h,Math.sin(a)*(roda*.73)-.067+.02*Math.sin(h*Math.PI)] as [number,number,number];
  };
  const mesh=new T.BufferGeometry(), pos:number[]=[],cores:number[]=[],face:number[]=[];
  const n=42,seg=21;
  const c1=new T.Color(marmore), c2=new T.Color(veio);
  for(let j=0;j<=seg;j++)for(let i=0;i<=n;i++) {
    const h=j/seg,a=i/n*Math.PI*2, c=c1.clone().lerp(c2,.64*Math.max(0, Math.sin(h*29+Math.cos(2*a+h*5)*2))**16);
    pos.push(...forma(a,h));cores.push(c.r,c.g,c.b);
    if(j<seg&&i<n){const v=j*(n+1)+i;face.push(v,v+n+1,v+1,v+1,v+n+1,v+n+2);}
  }
  mesh.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  mesh.setAttribute("color",new T.Float32BufferAttribute(cores,3));
  mesh.setIndex(face);mesh.computeVertexNormals();
  const exterior=m.malha(mesh,"#ffffff",[0,0,0]);exterior.name="espelhos:cariatide:saia";exterior.material.vertexColors=true;
  // Pregas elevadas na lateral e adorno assimétrico de sustentação.
  for(const a of [.49,1.13,1.85,2.42,3.08]) {
    m.galho(marmore,[0,.22,.45,.72,.99].map((h,i)=>{
      const [x,y,z]=forma(a-.12*Math.sin(h*Math.PI),h);return [x*1.014,y,z+.018,[.021,.03,.033,.026,.016][i]];
    }),7).name="espelhos:cariatide:prega:"+a;
  }
  mt.ovo(marmore,[.096,1.44,-.052],[.183,.27,.133],-.10);
  mt.galho(dourado,[[-.085,1.42,.015],[.00,1.33,.096],[.117,1.31,.105],[.268,1.39,.045]].map(([x,y,z])=>[x,y,z,.025]),8);
  md.galho(marmore,[[.227,1.61,-.06,.079],[.357,1.73,-.085,.061],[.38,1.91,-.088,.047],[.27,2.02,.005,.037]],10);
  me.galho(marmore,[[-.049,1.59,-.035,.083],[-.181,1.38,.013,.064],[-.145,1.13,.078,.044],[.034,1.12,.131,.033]],10);
  me.ovo(marmore,[.04,1.13,.139],[.069,.043,.029]);
  md.ovo(marmore,[.265,2.014,.009],[.043,.054,.035]);
  mh.ovo(marmore,[.104,1.677,-.044],[.075,.105,.07]);
  mh.ovo(marmore,[.103,1.806,-.025],[.113,.151,.112],-.14);
  mh.ovo(pedra,[.102,1.877,-.079],[.124,.103,.117],-.16);
  mh.ovo(pedra,[.089,1.92,-.137],[.09,.074,.081]);
  mh.ovo(marmore,[.103,1.79,.082],[.029,.043,.052],.18);
  for(const s of [-1,1]) {
    mh.galho(pedra,[[.105+s*.092,1.879,-.026,.035],[.105+s*.096,1.815,-.05,.027],[.105+s*.094,1.738,-.075,.018]],8);
    mh.galho(veio,[[.105+s*.085,1.835,.056,.01],[.105+s*.054,1.832,.074,.009],[.105+s*.027,1.823,.082,.007]],7);
  }
  mh.galho(dourado,[[.006,1.889,.004,.019],[.048,1.939,.047,.024],[.107,1.951,.056,.026],[.169,1.931,.047,.021],[.202,1.882,.005,.017]],10);
  mh.gema("#91aec9",[.106,1.951,.072],[.022,.041,.017]);
  const cap=mc.malha(new T.CylinderGeometry(.29,.233,.065,8),marmore,[.126,2.034,-.038]);cap.rotation.y=Math.PI/8;
  mc.malha(new T.BoxGeometry(.48,.086,.33),pedra,[.126,2.103,-.038]);
  mc.malha(new T.BoxGeometry(.52,.035,.364),dourado,[.126,2.15,-.038]);
  for(const s of [-1,1]) {
    const voluta=mc.malha(new T.TorusGeometry(.061,.018,8,18),dourado,[.126+s*.16,2.093,.142]);
    voluta.scale.y=.74;
  }
}
