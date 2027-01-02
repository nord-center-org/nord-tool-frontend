import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const basalto="#485062",cinza="#667285",ferro="#363f4c", cobre="#a47c5b";
function asa(m:BancadaMob,s:number){
  const centro=new T.Vector3(s*.217,.747,-.162),v=[[.232,.921,-.173],[.419,1.159,-.257],[.702,.995,-.365],[.834,.792,-.393],[.709,.736,-.308],[.699,.597,-.392],[.544,.648,-.289],[.454,.477,-.284],[.353,.553,-.175],[.228,.607,-.134]].map(([x,y,z])=>new T.Vector3(s*x,y,z));
  const p:number[]=[],c:number[]=[],ix:number[]=[],g=new T.BufferGeometry(),fundo=new T.Color("#414b60"),luz=new T.Color("#788394");
  for(let i=0;i<v.length-1;i++){
    const início=p.length/3;
    for(let j=0;j<=10;j++)for(let k=0;k<=6;k++){
      const u=j/10,t=k/6,q=v[i].clone().lerp(v[i+1],u).lerp(centro,1-t);
      q.z+=.067*Math.sin(Math.PI*t)*Math.sin(Math.PI*u);
      p.push(q.x,q.y,q.z);
      const cor=fundo.clone().lerp(luz,.22+.39*t+.19*Math.sin(q.x*22+q.y*17)**2);c.push(cor.r,cor.g,cor.b);
      if(j&&k){const b=início+j*7+k;ix.push(b-8,b-7,b,b-8,b,b-1);}
    }
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#d8e5ed");
  for(const j of [1,3,5,7]){
    const o=v[j];
    m.galho(j===1?cinza:basalto,[[centro.x,centro.y,centro.z,.049],[centro.x*.44+o.x*.56,centro.y*.45+o.y*.55+.05,centro.z*.43+o.z*.57,.029],[o.x,o.y,o.z,.006]],8);
  }
}
export function gargulaDeCornija(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:gargula:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.603,-.102]),m=bancadaMob(c),mh=bancadaMob(junta(c,"cabeca",[0,.741,.045])),mt=bancadaMob(junta(c,"cauda",[0,.604,-.379]));

  m.ovo(basalto,[0,.603,-.102],[.248,.285,.337],-.36);
  m.ovo(cinza,[0,.741,.045],[.195,.256,.241],-.44);
  mh.ovo(basalto,[0,.926,.213],[.171,.189,.171],-.31);
  mh.ovo(cinza,[0,.843,.352],[.159,.079,.145],.12);
  mh.galho(ferro,[[-.131,.823,.386,.014],[0,.796,.477,.017],[.129,.822,.390,.014]],7);
  for(const s of [-1,1]){
    asa(bancadaMob(junta(c,"asa:"+s,[s*.217,.747,-.162])),s);
    for(let j=0;j<3;j++){
      const y=.675+j*.049,x=s*(.038+j*.012);
      m.galho("#99a0a4",[[x,y,.248,.007],[x+s*.037,y+.011,.229,.006],[x+s*.082,y+.009,.198,.004]],5);
    }
    m.galho("#8c7763",[[s*.120,.665,.243,.014],[s*.170,.589,.242,.015],[s*.198,.509,.219,.011]],6);
    mh.galho(ferro,[[s*.079,1.046,.126,.042],[s*.138,1.163,.066,.036],[s*.178,1.24,-.018,.019],[s*.174,1.279,-.058,.004]],9);
    mh.olho(s*.096,.926,.346,.037,"#a7d6ec");
    mh.galho(basalto,[[s*.063,.956,.354,.020],[s*.106,.967,.342,.024],[s*.154,.931,.310,.019]],7);
    const md=bancadaMob(junta(c,"dianteira:"+s,[s*.130,.674,.065]));md.galho(cinza,[[s*.130,.674,.065,.086],[s*.221,.491,.192,.074],[s*.243,.249,.212,.062],[s*.257,.084,.255,.047]],10);
    const mp=bancadaMob(junta(c,"traseira:"+s,[s*.179,.379,-.250]));mp.ovo(basalto,[s*.194,.350,-.283],[.129,.177,.124],.29);
    mp.galho(basalto,[[s*.179,.379,-.250,.076],[s*.218,.185,-.288,.064],[s*.234,.069,-.175,.044]],9);
    for(const z of [.255,-.194])for(let j=-1;j<=1;j++)(z>0?md:mp).galho(cobre,[[s*.247+j*.034,.062,z+.018,.023],[s*.250+j*.039,.031,z+.079,.020],[s*.251+j*.042,.013,z+.112,.007]],5);
  }
  mt.galho(basalto,[[0,.604,-.379,.080],[.072,.399,-.493,.067],[.212,.234,-.491,.050],[.365,.143,-.353,.030],[.433,.162,-.203,.008]],10);
}
