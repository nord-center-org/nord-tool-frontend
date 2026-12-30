import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const musgo="#688373",pele="#749384", marfim="#ced0aa";
function concha(m:BancadaMob,s:number){
  const g=new T.BufferGeometry(),p:number[]=[],idx:number[]=[],rgb:number[]=[],n=36,H=20;
  const cor=new T.Color("#74634e"),fóssil=new T.Color("#b0a57a"),terra=new T.Color("#455f53");
  for(let i=0;i<=H;i++)for(let j=0;j<=n;j++){
    const u=i/H,a=j/n*2*Math.PI;
    const r=.388*Math.sin(Math.PI*u*.5)**.76*(1+.025*Math.sin(a*6+u*8));
    const x=s*(.059+.169*Math.cos(Math.PI*u*.5)),z=-.148+Math.cos(a)*r*.97;
    const y=.512+Math.sin(a)*r;
    p.push(x,y+.014*Math.sin(a*16)*u,z);
    const veio=Math.abs(Math.sin(4.4*u-.61*a));
    const c=cor.clone().lerp(fóssil,Math.exp(-veio*9)*.66+.12*Math.sin(a*8+u*9)**2).lerp(terra,.29*Math.max(0,Math.sin(a)));
    rgb.push(c.r,c.g,c.b);
    if(i&&j){const l=i*(n+1)+j;idx.push(l-n-2,l-n-1,l,l-n-2,l,l-1);}
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();m.malha(g,"#efe6ce");
  const pontos:[number,number,number,number][]=[];
  for(let j=0;j<37;j++){
    const u=j/36,a=.43+u*3.8*Math.PI,r=.013+.367*u*.97;
    pontos.push([s*(.056+.170*Math.sqrt(Math.max(0,1-(r/.385)**2))),.51+Math.sin(a)*r,-.148+Math.cos(a)*r*.97,.009+.010*u]);
  }
  m.galho("#ae9f73",pontos,5);
}
export function caracolDeBruma(root:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:caracol:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(root,"corpo",[0,0,0]),m=bancadaMob(c),head=junta(c,"cabeca",[0,.243,.465]),mh=bancadaMob(head),shell=junta(c,"concha",[0,.338,-.146]),ms=bancadaMob(shell);
  m.ovo(pele,[0,.107,-.100],[.225,.105,.493],-.033).name="bosque:caracol:pe";
  m.ovo("#86a186",[0,.151,.273],[.179,.118,.317],.13).name="bosque:caracol:frente";
  ms.ovo(musgo,[0,.338,-.146],[.212,.281,.351]);
  mh.ovo(pele,[0,.243,.465],[.149,.154,.155],-.13);
  for(const s of [-1,1]){
    concha(ms,s);
    const eye=bancadaMob(junta(head,"olho:"+s,[s*.074,.316,.483]));eye.galho(musgo,[[s*.074,.316,.483,.032],[s*.104,.385,.535,.028],[s*.152,.492,.539,.021],[s*.165,.524,.527,.012]],8);
    eye.olho(s*.163,.535,.558,.032,"#e3dba4");
    bancadaMob(junta(head,"antena:"+s,[s*.081,.232,.541])).galho(pele,[[s*.081,.232,.541,.018],[s*.131,.260,.619,.011],[s*.166,.272,.624,.003]],6);
    for(let j=0;j<4;j++){
      const x=s*(.111+j*.034),y=.850-.026*j,z=-.271+j*.038;
      const mf=bancadaMob(junta(shell,"ramo:"+s+":"+j,[x,y-.11,z]));mf.galho(musgo,[[x,y-.11,z,.020],[x+s*.016,y-.011,z,.017],[x+s*.046,y+.045,z+.029,.008]],6);
      mf.folha(j%2?"#90a47f":"#758e73",[x+s*.046,y+.045,z+.029],[x+s*.061,y+.067,z+.081],[x+s*.085,y+.016,z+.137],.042,marfim);
    }
  }
  ms.ovo("#7f7355",[0,.518,-.146],[.072,.384,.374]);
  ms.galho("#c0af7f",[[0,.635,.198,.012],[0,.79,.125,.016],[0,.873,-.015,.014],[0,.898,-.159,.014],[0,.824,-.360,.011]],6);
  const ta=bancadaMob(junta(head,"taca",[0,.349,.453]));ta.galho("#a1bb9a",[[0,.349,.453,.028],[.003,.427,.409,.021],[.051,.488,.346,.014],[.061,.562,.322,.010]],7);
  const g=new T.LatheGeometry([new T.Vector2(.008,-.029),new T.Vector2(.081,-.031),new T.Vector2(.121,.008),new T.Vector2(.099,.038),new T.Vector2(.077,.018),new T.Vector2(.013,.005)],18);
  ta.malha(g,"#c6bb87",[.060,.587,.321]).rotation.z=.16;
  ta.gema("#b7daaa",[.062,.613,.321],[.036,.051,.035]).name="bosque:caracol:bruma";
}
