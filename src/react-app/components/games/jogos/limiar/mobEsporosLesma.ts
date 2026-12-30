import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const uva="#765473",pétala="#bd82a8";
type A=[number,number,number,number];
function corpo(m:BancadaMob){
  const anéis:A[]=[[-.66,.057,.025,.018],[-.55,.10,.12,.083],[-.36,.14,.20,.126],[-.11,.165,.24,.161],[.16,.199,.256,.198],[.37,.231,.211,.211],[.53,.252,.149,.151],[.63,.223,.080,.053],[.655,.213,.016,.014]];
  const p:number[]=[],ix:number[]=[],col:number[]=[], n=28;
  const escuro=new T.Color("#533f59"),claro=new T.Color("#cf9dba"),pele=new T.Color("#8e5a83");
  for(let i=0;i<anéis.length;i++){
    const[z,y,w,h]=anéis[i];
    for(let j=0;j<n;j++){
      const a=j/n*Math.PI*2,r=1+.059*Math.sin(j*2.7+i*1.01);
      p.push(Math.cos(a)*w*r,Math.max(.006,y+Math.sin(a)*h*r),z+.013*Math.sin(a*5+i));
      const c=pele.clone().lerp(escuro,Math.max(0,Math.sin(a))*Math.cos(i*.92+j*2.17)**2*.67).lerp(claro,.33*Math.max(0,-Math.sin(a))+.18*Math.sin(i*3.93+j*1.71)**2);
      col.push(c.r,c.g,c.b);
      if(i){const k=i*n+j,h=i*n+(j+1)%n;ix.push(k-n,h-n,k,h-n,h,k);}
    }
  }
  for(let i=1;i<n-1;i++){const k=(anéis.length-1)*n;ix.push(0,i,i+1,k,k+i+1,k+i);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();const malha=m.malha(g,"#fff0e1");malha.material.roughness=.48;malha.name="esporos:lesma:pele";
}
function roseta(m:BancadaMob,k:number){
  const a=k/10*Math.PI*2,x=Math.cos(a),z=Math.sin(a),larg=.149+.032*Math.cos(k*4.81);
  const base:[number,number,number]=[x*.025,.303,-.094+z*.025];
  const meio:[number,number,number]=[x*larg,.507+.065*Math.sin(k*3.72),-.094+z*larg];
  const ponta:[number,number,number]=[x*(larg+.098),.381+.026*Math.cos(k*2.53),-.094+z*(larg+.112)];
  m.folha(k%3===0?"#e0a1bd":pétala,base,meio,ponta,.071,k%2===0?"#c090b9":"#70496e");
  m.galho("#705468",[[...base,.022],[...meio,.014],[...ponta,.004]],5);
}
export function lesmaRoseta(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:lesma:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,0,0]),m=bancadaMob(c),flor=junta(c,"flor",[0,.310,-.091]),mf=bancadaMob(flor);
  corpo(m);
  const folha=mf.ovo("#6a5362",[0,.310,-.091],[.161,.112,.187]);
  folha.material.roughness=.83;
  for(let k=0;k<10;k++){const a=k/10*Math.PI*2;roseta(bancadaMob(junta(flor,"petala:"+k,[Math.cos(a)*.025,.303,-.094+Math.sin(a)*.025])),k);}
  for(const [x,y,z,w] of [[-.051,.523,-.091,.09],[.053,.448,-.137,.062],[.042,.412,-.042,.053]]){
    const funil=bancadaMob(junta(flor,"funil:"+x,[x*.54,.337,z]));funil.galho("#bc8999",[[x*.54,.337,z,.024],[x,y-.033,z,.018],[x,y,z,.015]],7);
    const g=new T.LatheGeometry([new T.Vector2(0,-.013),new T.Vector2(w*.48,-.008),new T.Vector2(w,.026),new T.Vector2(w*.81,.042),new T.Vector2(w*.53,.037),new T.Vector2(0,.012)],22);
    funil.malha(g,"#e4a1bf",[x,y,z]).rotation.z=x*2.7;
    for(let i=0;i<8;i++){const a=i*Math.PI/4;
      funil.galho("#975f83",[[x,y-.010,z,.004],[x+Math.cos(a)*w*.52,y-.003,z+Math.sin(a)*w*.52,.004],[x+Math.cos(a)*w*.88,y+.021,z+Math.sin(a)*w*.88,.001]],4);
    }
  }
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4, x=.075*Math.cos(a),z=-.093+.076*Math.sin(a), y=.419+.032*Math.cos(k*4.1);
    mf.galho("#cf9db4",[[x*.60,.369,-.093+(z+.093)*.64,.012],[x,y,z,.009]],4);
    mf.ovo("#ebbd8e",[x,y,z],[.023,.019,.022]);
  }
  for(const s of [-1,1]){
    const olho=bancadaMob(junta(c,"olho:"+s,[s*.093,.320,.472]));olho.galho(uva,[[s*.093,.320,.472,.045],[s*.116,.398,.528,.035],[s*.169,.492,.555,.026],[s*.182,.532,.551,.016]],8);
    olho.ovo("#503c53",[s*.181,.531,.561],[.040,.038,.039]);olho.olho(s*.184,.540,.590,.030,"#eec092");
    bancadaMob(junta(c,"antena:"+s,[s*.102,.208,.551])).galho("#78476c",[[s*.102,.208,.551,.018],[s*.141,.223,.607,.013],[s*.162,.250,.652,.004]],6);
    m.galho("#986b91",[[s*.060,.097,-.610,.014],[s*.182,.082,-.351,.017],[s*.236,.066,-.02,.016],[s*.224,.093,.282,.012],[s*.114,.157,.56,.006]],6).name="esporos:lesma:listra:"+s;
  }
}
