import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

const familias=["catedral-dos-chapeus","paredao-de-orelhas","galhada-luminosa"] as const;
const roxo=["#47354f","#745573","#a76e92","#c4709d","#b68da6","#80577d"];
const marfim=["#654c69","#8d718a","#b993a9","#d6afb8","#78657b"];
const TAU=Math.PI*2;
type P=[number,number,number];
type Tri={p:[P,P,P];cor:string;luz:boolean};
export function coloniasDeEsporos(c:CampoPartidaWilddraw){
  const a=c.acaso,faces:Tri[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:typeof familias[number]}[]=[];
  const tri=(p:P,q:P,r:P,cor:string,luz=false)=>faces.push({p:[p,q,r],cor,luz});
  function fiadas(b:P[],t:P[],tons:string[],luz=false){
    for(let k=0;k<b.length;k++){
      const j=(k+1)%b.length;
      tri(b[k],t[k],b[j],tons[k%tons.length],luz);tri(t[k],t[j],b[j],tons[k%tons.length],luz);
    }
  }
  function nervura(pts:P[],r:number,tons:string[],luz=false){
    let anterior:P[]|undefined;
    pts.forEach(([x,y,h],i)=>{
      const [xx,yy,hh]=pts[Math.min(i+1,pts.length-1)], [ax,ay,ah]=pts[Math.max(0,i-1)];
      const u=xx-ax,v=yy-ay,w=hh-ah,di=Math.hypot(u,v,w)||1;
      const l=Math.hypot(u,w)||1,ex=-w/l,ez=u/l;
      const fx=v*ez/di,fy=(w*ex-u*ez)/di,fz=-v*ex/di;
      const R=r*(1-.64*(i/(pts.length-1)));
      const anel=Array.from({length:7},(_,k):P=>{
        const t=k*TAU/7,ca=Math.cos(t)*R,sa=Math.sin(t)*R;
        return [x+ca*ex+sa*fx,y+sa*fy,h+ca*ez+sa*fz];
      });
      if(anterior)fiadas(anterior,anel,tons,luz);
      anterior=anel;
    });
  }
  function copa(x:number,y:number,z:number,w:number,d:number,H:number,n:number,taca=false){
    const N=w<.28?12:22;
    const riscos=Array.from({length:N},(_,k)=>k*TAU/N+(a(n+k+10)-.5)*.108);
    const anel=(R:number,h:number,torce:number)=>riscos.map((t,k):P=>{
      const f=.92+.10*Math.cos(t*3+.27*n)+.08*Math.sin(t*5-n*.01);
      const onda=(.078*Math.sin(t*4+n)+.036*Math.sin(t*9))*R;
      return [x+Math.cos(t+torce)*R*w*f,y+Math.sin(t+torce)*R*d*f,z+h*H+onda*H+(a(n+k)-.5)*.045*R];
    });
    const topo=anel(.25,taca?.16:.76,.06),meio=anel(.68,taca?.29:.55,.019),beira=anel(1,taca?.66:.12,0);
    const saia=anel(.937,taca?.47:-.035,0),centro=anel(.119,taca?.18:-.27,-.03);
    const pel=[...roxo.slice(n%6),...roxo.slice(0,n%6)];
    const faixa=Array.from({length:N},(_,j)=>pel[(Math.floor(j/4)+2)%6]);
    fiadas(topo,meio,faixa);fiadas(meio,beira,faixa);
    fiadas(beira,saia,[pel[2],pel[2],pel[3],pel[2]]);
    const alto:P=[x,y,z+H*(taca?.18:.79)];
    for(let k=0;k<N;k++){
      const j=(k+1)%N,t=riscos[k];
      tri(topo[k],alto,topo[j],pel[k%3]);
      tri(saia[k],centro[k],centro[j],marfim[k%marfim.length]);tri(saia[k],centro[j],saia[j],marfim[k%marfim.length]);
      if(k%3===0){
        const u=Math.cos(t),v=Math.sin(t),C:P=[x+u*w*.59,y+v*d*.59,(saia[k][2]+centro[k][2])*.5-.024];
        const A:P=[C[0]-v*.03,C[1]+u*.03,C[2]];
        tri(centro[k],C,A,"#da9cb2",true);tri(C,saia[k],A,"#da9cb2",true);
      }
    }
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=84232+i*479,tipo=familias[(Math.floor(a(84230)*3)+i)%3];
    const rx=tipo==="catedral-dos-chapeus"?3.51:3.16,ry=1.39;
    const locais=[6,10,14,18,22],j=Math.floor(a(n)*5);
    let pos:{x:number;y:number}|undefined;
    for(const d of [1.52,2.48]){
      const y=(i?18:0)+lado*d;
      const x=locais.slice(j).concat(locais.slice(0,j)).map(p=>p+(a(n+5)-.5)*.71).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){pos={x,y};break;}
    }
    if(!pos)continue;
    const {x,y}=pos;
    bases.push({x,y,rx,ry,tipo});
    const z=baseSolidaJardim(c,x,y);
    const raiz=(u:number,v:number,h:number):P=>[x+u,y+v,z+h];
    const chao=(u:number,v:number):P=>[x+u,y+v,baseSolidaJardim(c,x+u,y+v)-.085];
    if(tipo==="catedral-dos-chapeus"){
      for(let k=0;k<6;k++){
        const u=(k-2.5)*.87,v=(a(n+k+17)-.5)*.60,altura=.68+(1-Math.abs(k-2.5)*.35)*(1.28+.35*a(n+k+5));
        const ponta=raiz(u*.89-.13,v+.075,altura);
        nervura([chao(u,v),raiz(u+.15,v-.17,.36),raiz(u*.92,v,altura*.68),ponta],.32,marfim);
        copa(...ponta,.76+.19*a(n+k+13),.51+.13*a(n+k+21),.45+.18*a(n+k+85),n+k*13);
        nervura([raiz(u+.12,v,.31),raiz(u+.09,v+lado*.41,.075),chao(u+.19,v+lado*.76)],.102,marfim);
      }
    }else if(tipo==="paredao-de-orelhas"){
      const s=a(n+12)>.5?1:-1;
      for(let k=0;k<6;k++){
        const u=(k-2.5)*.79, parede=-(.13+.35*Math.sin(k*Math.PI/5))*lado;
        const base=chao(u,parede),z0=base[2]+.13,H=.48+.69*Math.sin(k*Math.PI/5)+a(n+k+19)*.26;
        const aneis:P[][]=[];
        for(let j=0;j<5;j++){
          const f=j/4,r=.45*(1-.42*f);
          aneis.push(Array.from({length:8},(_,h):P=>{
            const t=h*Math.PI/4,xx=x+u+Math.cos(t)*r+s*f*.33,yy=y+parede+Math.sin(t)*r*.78;
            return [xx,yy,j?z0+H*f+(a(n+j+h*19)-.5)*.12:baseSolidaJardim(c,xx,yy)-.07];
          }));
        }
        for(let j=0;j<4;j++)fiadas(aneis[j],aneis[j+1],["#513c53","#645264","#726374","#4c4152"]);
        for(let j=1;j<7;j++)tri(aneis[4][0],aneis[4][j],aneis[4][j+1],"#76626d");
        for(let j=0;j<2+(k%3===1?1:0);j++){
          const q=z0+.31+j*.33;
          copa(x+u+.15*j,y+parede-lado*(.21+j*.09),q,.56-j*.05,.46,.28,n+k*17+j,true);
        }
      }
    }else{
      const H=1.35+a(n+8)*.38,A=raiz(0,0,H*.56);
      nervura([chao(0,.14),raiz(.27,-.11,.63),A,raiz(-.21,0,H)],.38,marfim);
      for(const s of [-1,1])for(let k=0;k<3;k++){
        const u=s*(.79+.69*k),v=lado*(.16+Math.sin(k*.9)*.28),altura=H+(2-k)*.21;
        const ponta=raiz(u,v,altura);
        nervura([A,raiz(u*.54,v*.64,H*.77),raiz(u*.82,v*.83,altura-.22),ponta],.128,marfim);
        copa(...ponta,.35+.14*a(n+s+k*3),.29,.38,n+21+k+s,true);
        if(k>0)nervura([raiz(u*.79,v*.77,altura-.13),raiz(u*.97,v*.90,altura-.35),raiz(u*1.06,v*.95,altura-.51)],.042,["#e3a5bb"],true);
      }
      for(let j=0;j<4;j++){
        const t=j*TAU/4+.25;
        const u=Math.cos(t),v=Math.sin(t);
        nervura([raiz(0,0,.36),raiz(u*.63,v*.49,.13),chao(u*.86,v*.85)],.119,marfim);
      }
    }
  }
  // Ninhos baixos e fios finos no solo, sem efeito em combate.
  const ninhos:{x:number;y:number;raio:number}[]=[];
  for(let j=0;j<180&&ninhos.length<19;j++){
    const n=86529+j*13,x=1.4+25.2*a(n),y=1.4+15.2*a(n+1),raio=.48+.21*a(n+2);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,raio+.1)===undefined||limiteVisualJardim(c,x,y)<raio+.20||
      ninhos.some(p=>Math.hypot(x-p.x,y-p.y)<2.0))continue;
    ninhos.push({x,y,raio});
    const chapeus=3+Math.floor(a(n+4)*5);
    for(let k=0;k<chapeus;k++){
      const t=TAU*k/chapeus+a(n+9)*TAU,r=raio*(.35+.32*a(n+k+21)),vx=Math.cos(t),vy=Math.sin(t);
      const xx=x+vx*r,yy=y+vy*r*.83,h=baseSolidaJardim(c,xx,yy);
      const caminho:P[]=Array.from({length:5},(_,i)=>{
        const f=i/4, dx=vx*r*(1.76+f*.27),dy=vy*r*(1.39+f*.32);
        const X=x+dx*f-vy*Math.sin(f*4+2*k)*.095*f,Y=y+dy*f+vx*Math.sin(f*4+2*k)*.089*f;
        return [X,Y,baseSolidaJardim(c,X,Y)+.009];
      });
      if(caminho.every(([X,Y])=>c.solo(X,Y,.11)!==undefined))nervura(caminho,.033,["#af748d","#8e647e"],k%3===0);
      const H=.09+.09*a(n+k+10),W=.137+.068*a(n+k+28);
      nervura([[xx,yy,h-.027],[xx+.012,yy,h+H*.42],[xx+.016,yy-.018,h+H]],.073,marfim);
      copa(xx+.016,yy-.018,h+H,W,W*.80,.094,n+k,k%2===0);
    }
  }
  for(const o of c.obstaculos){
    const h=baseSolidaJardim(c,o.x,o.y),H=(o.r<.5?.22:.65)+a(87400+o.i)*.22;
    const copaR=o.r<.5?.22:.54;
    nervura([[o.x,o.y,h-.075],[o.x-.025,o.y+.04,h+H*.52],[o.x+.031,o.y,h+H]],copaR*.41,marfim);
    copa(o.x+.031,o.y,h+H,copaR,copaR*.89,H*.49,87500+o.i,true);
  }
  return {bases,faces,ninhos};
}
