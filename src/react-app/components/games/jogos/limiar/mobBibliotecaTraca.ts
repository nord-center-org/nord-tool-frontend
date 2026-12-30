import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const noz="#463026", sépia="#654c34", âmbar="#b68849", papel="#e8c994";
const ponto=(s:number,u:number,v:number)=>{
  const z=.435-u*.98;
  const abertura=(.048+.345*Math.sin(Math.PI*u**.74)**.83)*(1-.12*u);
  return new T.Vector3(s*(.034+abertura*v),.211+(.078+.068*Math.sin(u*3))*v-.069*u+.064*v**3*Math.sin(u*8-.7),z+.075*v*(1-u));
};

function asa(m:BancadaMob,s:number){
  const geo=new T.BufferGeometry(), pos:number[]=[], cor:number[]=[], ix:number[]=[];
  const dourado=new T.Color(papel), gasto=new T.Color("#8e5c3e"), mancha=new T.Color("#aa7451");
  for(let i=0;i<=25;i++)for(let j=0;j<=12;j++){
    const u=i/25,v=j/12,p=ponto(s,u,v);
    const fibra=.003*Math.sin(i*3.37+j*2.7)+.002*Math.sin(i*.7+j*.9);
    pos.push(p.x+v**5*fibra,p.y+fibra,p.z);
    const borda=v**6*.74+.15*u, umidade=Math.max(0,Math.sin(u*16-v*12))*Math.max(0,Math.cos(u*38+v*4));
    const tom=dourado.clone().lerp(gasto,borda).lerp(mancha,umidade*.46).multiplyScalar(.96+fibra*11);
    cor.push(tom.r,tom.g,tom.b);
    if(i&&j){const a=i*13+j,b=a-13;ix.push(b-1,b,a,b-1,a,a-1);}
  }
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(cor,3));
  geo.setIndex(ix);geo.computeVertexNormals();m.malha(geo,"#fff3da");
  // The forewing reads as folded manuscript: rows of broken marks follow the fold, not a flat decal.
  for(let linha=0;linha<6;linha++){
    const u=.24+linha*.092;
    for(let item=0;item<4;item++){
      if((linha+item*2)%7===5)continue;
      const início=.24+item*.155+.008*Math.sin(item+linha), fim=início+.059+.04*Math.cos(linha+item*1.7)**2;
      const a=ponto(s,u,início),b=ponto(s,u-.005,fim);
      m.galho(linha===0&&item<2?"#894638":"#917352",[[a.x,a.y+.008,a.z,.003],[b.x,b.y+.008,b.z,.002]],3);
    }
  }
  for(let i=0;i<3;i++){
    const folha=new T.BufferGeometry(), p:number[]=[], q:number[]=[];
    for(let j=0;j<=13;j++)for(const v of [.66+i*.070,1.+i*.022]){
      const a=ponto(s,.11+j*.059,v); p.push(a.x,a.y-.017-i*.009,a.z-.024-i*.019);
      if(j&&p.length/3%2===0){const n=p.length/3-1;q.push(n-3,n-2,n,n-3,n,n-1);}
    }
    folha.setAttribute("position",new T.Float32BufferAttribute(p,3));folha.setIndex(q);folha.computeVertexNormals();
    m.malha(folha,["#c69e69","#a77c4b","#8f663f"][i]);
  }
}
export function tracaFolio(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:traca:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.16,.10]),m=bancadaMob(c),cab=junta(c,"cabeca",[0,.181,.425]),mc=bancadaMob(cab);
  m.galho(noz,[[0,.163,.37,.117],[0,.158,.1,.142],[0,.14,-.14,.12],[0,.103,-.41,.058],[0,.106,-.48,.013]],12);
  for(let i=0;i<5;i++){const z=-.038-i*.081,r=.133-i*.015;
    m.galho(i%2?sépia:"#82613d",[[-r,.142,z,.013],[-r*.56,.078,z-.014,.014],[0,.063,z-.018,.016],[r*.6,.08,z-.014,.014],[r,.142,z,.011]],6);
  }
  mc.ovo(sépia,[0,.181,.425],[.118,.10,.112]);
  mc.galho("#97734b",[[-.065,.218,.384,.021],[-.042,.251,.361,.023],[0,.260,.353,.026],[.048,.251,.365,.024],[.065,.218,.384,.021]],8);
  m.galho("#5b402c",[[0,.258,.359,.027],[0,.238,.171,.021],[0,.214,-.08,.015],[0,.167,-.41,.007]],8);
  for(const s of [-1,1]){
    asa(bancadaMob(junta(c,"asa:"+s,[s*.034,.211,.1])),s);
    mc.ovo("#28201a",[s*.081,.213,.493],[.048,.044,.04]);
    mc.ovo("#80563b",[s*.087,.232,.514],[.018,.012,.008]);
    const antena=bancadaMob(junta(cab,"antena:"+s,[s*.035,.227,.489]));
    antena.galho(âmbar,[[s*.035,.227,.489,.014],[s*.064,.307,.533,.012],[s*.111,.354,.612,.009],[s*.181,.329,.661,.003]],7);
    for(let i=0;i<6;i++){
      const k=i/5, x=.067+k*.103,y=.317+Math.sin(k*2.8)*.032,z=.544+k*.112;
      antena.galho(sépia,[[s*x,y,z,.006],[s*(x+.03+k*.011),y+.01,z-.021,.004],[s*(x+.048),y+.018,z-.046,.0015]],4);
    }
    for(let i=0;i<3;i++){
      const z=.33-i*.20,b=.184-i*.009;
      const p:[number,number,number]=[s*.095,.133,z],q:[number,number,number]=[s*b,.126,z-.048],l=junta(c,"pata:"+s+":"+i,p),k=junta(l,"joelho:"+s+":"+i,q);
      bancadaMob(l).galho(noz,[[...p,.037],[...q,.027]],7);
      bancadaMob(k).galho(noz,[[...q,.027],[s*(b+.046),.048,z+.014,.018],[s*(b+.062),.017,z+.069,.009],[s*(b+.092),.006,z+.106,.005]],7);
    }
  }
}
