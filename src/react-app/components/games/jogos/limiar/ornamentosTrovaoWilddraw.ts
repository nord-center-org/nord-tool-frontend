import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;luz:boolean};
const familias=["coroa-do-para-raios","portao-do-ferrolho","sino-da-cornija"] as const;
const granito=["#65768b","#8391a1","#516073","#718091","#9ca7ae","#616776"];
const bronze=["#8c7157","#b29167","#d2ab75","#a07d52"];
const ferro=["#3a5369","#6a849a","#456373","#8ba3b0"];
const tau=2*Math.PI;

export function fortificacoesDoTrovao(c:CampoPartidaWilddraw){
  const a=c.acaso,faces:Face[]=[],apoios:P[]=[], condutores:P[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:typeof familias[number]}[]=[];
  const tri=(p:P,q:P,r:P,cor:string,luz=false)=>faces.push({p:[p,q,r],cor,luz});
  function fechar(m:P[][],pal:string[],luz=false){
    const N=m[0].length;
    for(let k=1;k<m.length;k++)for(let i=0;i<N;i++){
      const j=(i+1)%N,col=pal[(i+k)%pal.length];
      tri(m[k-1][i],m[k][i],m[k-1][j],col,luz);tri(m[k-1][j],m[k][i],m[k][j],col,luz);
    }
    for(const A of [m[0],m[m.length-1]])for(let i=1;i<N-1;i++)tri(A[0],A[i],A[i+1],pal[(i+1)%pal.length],luz);
  }
  function tubo(pontos:P[],r:number,pal:string[]){
    const m=pontos.map(([x,y,z],i)=>{
      const A=pontos[Math.max(0,i-1)],B=pontos[Math.min(pontos.length-1,i+1)];
      const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],h=Math.hypot(dx,dy),d=Math.hypot(h,dz)||1;
      const ux=h>1e-7?-dy/h:1,uy=h>1e-7?dx/h:0;
      return Array.from({length:6},(_,j):P=>{
        const t=j*tau/6,u=Math.cos(t)*r,v=Math.sin(t)*r;
        return [x+ux*u+uy*dz/d*v,y+uy*u-ux*dz/d*v,z+h/d*v];
      });
    });
    fechar(m,pal);
  }
  function bloco(x:number,y:number,z:number,w:number,d:number,h:number,t:number,k:number,terreno=false,pal=granito){
    const b=.19;
    const contorno=[[-1+b,-1],[1-b,-1],[1,-1+b],[1,1-b],[1-b,1],[-1+b,1],[-1,1-b],[-1,-1+b]];
    const m=[0,.16,.83,1].map((f,j)=>contorno.map(([u,v],i):P=>{
      const g=(j===1||j===2?1:.92)*(.97+.045*a(k+i)),X=x+g*(w*u*Math.cos(t)-d*v*Math.sin(t)),Y=y+g*(w*u*Math.sin(t)+d*v*Math.cos(t));
      const base=terreno?baseSolidaJardim(c,X,Y)-.12:z;
      if(terreno&&j===0)apoios.push([X,Y,base]);
      return [X,Y,j===0?base:z+h*f+.013*(a(k+i*17)-.5)];
    }));
    fechar(m,[pal[k%pal.length],pal[(k+4)%pal.length],pal[(k+1)%pal.length],pal[k%pal.length]]);
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=101010+i*547,tipo=familias[(Math.floor(a(101003)*3)+i)%3],rx=3.13,ry=1.26;
    const locais=[6,10,14,18,22],j=Math.floor(a(n)*5);
    let pos:{x:number;y:number}|undefined;
    for(const dist of [1.42,2.29]){
      const y=(i?18:0)+lado*dist;
      const x=locais.slice(j).concat(locais.slice(0,j)).map(v=>v+(a(n+2)-.5)*.70).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){pos={x,y};break;}
    }
    if(!pos)continue;
    const {x,y}=pos,z=baseSolidaJardim(c,x,y),inv=a(n+5)<.5?-1:1;
    bases.push({x,y,rx,ry,tipo});
    const P=(u:number,v:number,h:number):P=>[x+u*inv,y+v*lado,z+h];
    function pedra(u:number,v:number,H:number,w:number,d:number,h:number,k:number,pe=false,t=0,pal=granito){
      bloco(...P(u,v,H),w,d,h,t,k,pe,pal);
    }
    function pilastra(u:number,v:number,N:number,k:number){
      pedra(u,v,0,.43,.42,.26,k,true);
      for(let j=0;j<N;j++)pedra(u,v,.24+j*.29,.35-j*.011,.34-j*.009,.274,k+j*3,false,.06*(a(k+j)-.5));
      pedra(u,v,.24+N*.29,.44,.41,.19,k+8);
      return .39+N*.29;
    }
    function espiral(u:number,v:number,H:number,R:number,ciclos:number){
      const pontos=Array.from({length:29},(_,j)=>{const f=j/28,t=tau*f*ciclos;return P(u+R*Math.cos(t),v+R*Math.sin(t),H+.71*f);});
      tubo(pontos,.041,bronze);
    }
    if(tipo==="coroa-do-para-raios"){
      const N=5+Math.floor(a(n+22)*3),H=1.25+.28*a(n+38);
      pedra(0,0,0,1.22,.89,.22,n,true);
      pedra(0,0,.21,.95,.70,.20,n+5);
      for(let k=0;k<N;k++){
        const t=k*tau/N,u=1.15*Math.cos(t),v=.71*Math.sin(t);
        const Hk=pilastra(u,v,2+(k%2),n+k*19);
        if(k%2===0||k===N-1){
          tubo([P(u,v,Hk),P(u*.79,v*.88,Hk+.31),P(u*.33,v*.55,H+.21)],.061,bronze);
          pedra(u,v,Hk-.02,.15,.14,.19,n+k+14,false,0,ferro);
        }
      }
      const anel=(r:number,h:number)=>Array.from({length:7},(_,j)=>P(r*Math.cos(j*tau/7),r*Math.sin(j*tau/7),h));
      fechar([anel(.04,H-.20),anel(.36,H+.25),anel(.04,H+.93)],["#465dce","#93caff","#65a0e7","#62a8dd"],true);
      tubo([P(0,0,.37),P(0,0,H+.09)],.09,ferro);
      espiral(0,0,.38,.31,2.35);
    }else if(tipo==="portao-do-ferrolho"){
      const W=1.08+.27*a(n+19),H=1.95+.28*a(n+25);
      for(const s of [-1,1]){
        pilastra(s*(W+.12),0,6,n+s*5);
        for(let j=0;j<4;j++){
          const u=s*(W+.54+j*.45),v=.16+j*.12;
          pedra(u,v,0,.29,.39,.29,n+j,true);
          for(let k=0;k<Math.max(2,5-j);k++)pedra(u,v,.26+k*.26,.25,.34,.248,n+j*13+k);
          pedra(u,v,.26+Math.max(2,5-j)*.26,.30,.38,.14,n+j+4);
        }
      }
      for(let k=0;k<11;k++){
        const t=k*Math.PI/10;
        pedra((W+.14)*Math.cos(t),0,H-.49+.82*Math.sin(t),.19,.38,.32,n+k*5,false,0);
      }
      for(let k=0;k<8;k++){const u=-W+(k+1)*(2*W)/9;tubo([P(u,-.08,.49),P(u,-.08,H-.50+.63*Math.sqrt(1-(u/W)**2))],.041,ferro);}
      pedra(0,-.12,1.25,W*.86,.09,.13,n+57,false,0,bronze);
      pedra(.17,-.26,1.21,.10,.12,.20,n+66,false,0,ferro);
    }else{
      const W=1.26+.36*a(n+13),H=pilastra(-W,0,5,n+13);
      pilastra(W,.11,5,n+31);
      pedra(0,.04,H,W+.46,.42,.23,n+91);
      for(const s of [-1,1]){
        const m=P(s*(W+.13),0,H+.19);
        tubo([m,P(s*(W+.54),-.09,H+.53),P(s*(W+.86),-.17,H+.31),P(s*(W+1.16),-.25,H+.13)],.10,granito);
        const A=P(s*(W+.72),-.19,H+.35),B=P(s*(W+.45),-.48,H+.83),C=P(s*(W+1.06),-.48,H+.50);
        tri(A,B,C,granito[1]);tri(A,P(s*(W+.94),-.48,H+.21),C,granito[2]);
      }
      const perfil=(r:number,h:number)=>Array.from({length:15},(_,j)=>P(r*Math.cos(j*tau/15),r*Math.sin(j*tau/15)*.90,h));
      tubo([P(0,.06,H+.07),P(0,.06,H-.21)],.09,ferro);
      fechar([perfil(.27,H-.16),perfil(.34,H-.35),perfil(.40,H-.81),perfil(.58,H-.96),perfil(.55,H-1.03)],bronze);
      tubo([P(0,0,H-.30),P(.09,-.01,H-1.23)],.065,ferro);
      fechar([perfil(.07,H-1.15),perfil(.17,H-1.26),perfil(.09,H-1.35)],bronze);
    }
  }
  for(let j=0;j<150&&condutores.length<20;j++){
    const n=107960+j*13,x=1+26*a(n),y=1+16*a(n+1);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,.50)===undefined||condutores.some(([u,v])=>Math.hypot(x-u,y-v)<1.93))continue;
    const h=baseSolidaJardim(c,x,y),t=a(n+3)*tau;
    condutores.push([x,y,h]);
    bloco(x,y,h,.30,.17,.105,t,n,true,ferro);
    for(const s of [-1,1])tubo([[x+s*.23*Math.cos(t),y+s*.23*Math.sin(t),h+.061],[x+s*.12*Math.cos(t),y+s*.12*Math.sin(t),h+.16],[x,y,h+.16]],.031,bronze);
  }
  for(const o of c.obstaculos){
    const h=baseSolidaJardim(c,o.x,o.y),r=Math.min(o.r*.81,.53),k=109010+o.i*7,H=.26+.35*a(k);
    bloco(o.x,o.y,h,r,r*.82,H,o.i*.73,k,true);
    bloco(o.x,o.y,h+H-.03,r*.88,r*.80,.15,o.i*.73,k+3,false,ferro);
    if(o.r>.4)tubo([[o.x-r*.39,o.y,h+H+.04],[o.x-r*.27,o.y,h+H+.28],[o.x+r*.25,o.y,h+H+.28],[o.x+r*.42,o.y,h+H+.05]],.044,bronze);
  }
  return {faces,bases,apoios,condutores};
}