import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;luz:boolean};
const familias=["triptico-da-majestade","varanda-das-cariatides","camarim-do-realejo"] as const;
const ouro=["#b48356","#e4b47c","#a97950","#ffce90","#805236"];
const veios=["#b6a2bc","#e1cadb","#91819f","#c7b6c4","#a39bad"];
const madeira=["#553b4b","#78505b","#63404a","#3c2d44"];
const vidro=["#645f91","#807ba9","#b8aed5","#d3cae3","#786d9c","#8d94bd"];
const tau=2*Math.PI;

export function galeriasDosEspelhos(c:CampoPartidaWilddraw){
  const faces:Face[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:typeof familias[number]}[]=[];
  const apoios:P[]=[],mosaicos:P[]=[],a=c.acaso;
  const tri=(p:P,q:P,r:P,cor:string,luz=false)=>faces.push({p:[p,q,r],cor,luz});
  function pele(A:P[],B:P[],pal:string[],fechar=true){
    for(let k=0;k<A.length-(fechar?0:1);k++){
      const j=(k+1)%A.length;
      tri(A[k],B[k],A[j],pal[k%pal.length]);tri(B[k],B[j],A[j],pal[k%pal.length]);
    }
  }
  function bloco(x:number,y:number,h:number,W:number,D:number,A:number,t:number,pal:string[],pe=false){
    const contorno=[[-.78,-1],[.78,-1],[1,-.74],[1,.74],[.78,1],[-.78,1],[-1,.74],[-1,-.74]];
    const fig=(r:number,H:number,base=false)=>contorno.map(([u,v]):P=>{
      const X=x+r*(u*W*Math.cos(t)-v*D*Math.sin(t)),Y=y+r*(u*W*Math.sin(t)+v*D*Math.cos(t));
      const z=base&&pe?baseSolidaJardim(c,X,Y)-.089:H;
      if(base&&pe)apoios.push([X,Y,z]);
      return [X,Y,z];
    });
    const B=fig(.94,h,true),M=fig(1,h+A*.23),T=fig(.92,h+A);
    pele(B,M,pal);pele(M,T,pal);
    for(let i=1;i<T.length-1;i++)tri(T[0],T[i],T[i+1],pal[1%pal.length]);
  }
  function perfil(x:number,y:number,z:number,W:number,D:number,R:number,H:number,n:number,pal:string[]){
    const alturas=[.00,.17,.38,.62,.83,1],forma=[.99,.91,.69,.63,.73,.46];
    const m=alturas.map((f,i)=>Array.from({length:12},(_,j):P=>{
      const t=tau*j/12,r=R*forma[i]*(1+.13*Math.cos(t*4+.19*i)),p=(a(n+j)-.5)*R*.10;
      return [x+r*Math.cos(t)*W+p,y+r*Math.sin(t)*D,z+f*H];
    }));
    for(let i=0;i<m.length-1;i++)pele(m[i],m[i+1],pal);
    for(let j=1;j<11;j++)tri(m[5][0],m[5][j],m[5][j+1],pal[1]);
  }
  function painel(x:number,y:number,z:number,W:number,H:number,t:number,n:number,quebrado:boolean){
    const pol=[[-.76,0],[.76,0],[1,.18],[1,.67],[.80,.87],[.38,1],[-.38,1],[-.80,.87],[-1,.67],[-1,.18]];
    const p=(u:number,h:number,d:number):P=>[x+u*Math.cos(t)-d*Math.sin(t),y+u*Math.sin(t)+d*Math.cos(t),z+h];
    const B=pol.map(([u,v])=>p(u*W,v*H,.11)),Me=pol.map(([u,v])=>p(u*W,v*H,-.068));
    const I=pol.map(([u,v])=>p(u*W*.86,H*(v*.85+.073),-.092));
    pele(B,Me,madeira);pele(Me,I,ouro);
    for(let k=0;k<10;k++){
      const j=(k+1)%10,q=(k%2?.87:.90);
      const v=(quebrado?.43:.50),m=p((a(n+20)-.5)*W*.70,H*v,-.098);
      const c0=vidro[(k+Math.floor(a(n+1)*6))%6];
      tri(I[k],m,I[j],c0);
      tri(B[k],B[j],p(0,H*.46,.114),madeira[k%4]);
      if(quebrado&&k%2===0){
        const Q=p(pol[k][0]*W*q,H*(pol[k][1]*.85+.073),-.101);
        tri(m,Q,p(pol[k][0]*W*.77,H*(pol[k][1]*.74+.12),-.101),"#e5d3e8");
      }
    }
    tri(p(-W*.59,H*.35,-.102),p(W*.54,H*.70,-.102),p(W*.48,H*.76,-.102),"#d4d1ed");
    tri(p(-W*.59,H*.35,-.102),p(W*.48,H*.76,-.102),p(-W*.62,H*.39,-.102),"#d4d1ed");
    for(const s of [-1,1])bloco(...p(W*.63*s,0,0),W*.24,.16,.17,t,ouro);
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=131200+i*613,tipo=familias[(Math.floor(a(131199)*3)+i)%3],rx=3.12,ry=1.22;
    const xs=[6,10,14,18,22],j=Math.floor(a(n)*5);
    let pos:{x:number;y:number}|undefined;
    for(const d of [1.36,2.25]){
      const y=(i?18:0)+lado*d;
      const x=xs.slice(j).concat(xs.slice(0,j)).map(x=>x+(a(n+6)-.5)*.72).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){pos={x,y};break;}
    }
    if(!pos)continue;
    const {x,y}=pos,z=baseSolidaJardim(c,x,y),t=i?Math.PI:0;
    const P=(u:number,v:number,h:number):P=>[x+u*lado,y+v*lado,z+h];
    bases.push({x,y,rx,ry,tipo});
    const H=(i?1.55:1.30)+.35*a(n+11);
    if(tipo==="triptico-da-majestade"){
      bloco(...P(0,0,0),2.25,.64,.18,t,veios,true);
      bloco(...P(0,0,.17),1.98,.50,.12,t,madeira);
      painel(...P(0,0,.26),.72,H,t,n,false);
      for(const s of [-1,1]){
        const giro=(.27+.22*a(n+s+20))*s;
        painel(...P(s*1.19,-.25,.235),.53,H*(.74+.11*a(n+s+45)),t+giro,n+s,true);
        bloco(...P(s*1.81,-.28,.178),.19,.18,.29,t,ouro);
      }
      for(let k=0;k<5;k++){
        const u=(k-2)*.21;
        tri(P(u-.10,-.071,H+.19),P(u+.10,-.071,H+.19),P(u,-.10,H+.42+.12*(1-Math.abs(k-2)*.3)),ouro[k]);
      }
    }else if(tipo==="varanda-das-cariatides"){
      const W=1.61+.32*a(n+18);
      bloco(...P(0,0,0),2.46,.68,.162,t,veios,true);
      for(const s of [-1,1]){
        bloco(...P(s*W,0,.14),.40,.42,.20,t,veios);
        perfil(...P(s*W,0,.32),1,.70,.39,H*.78,n+s,veios);
        perfil(...P(s*W,-.08,H*.78+.28),.85,.84,.22,.29,n+12+s,veios);
        bloco(...P(s*W,0,H*.78+.57),.46,.43,.16,t,ouro);
      }
      bloco(...P(0,.06,H*.78+.72),W+.52,.54,.18,t,veios);
      bloco(...P(0,-.37,H*.78+.84),W+.54,.075,.11,t,ouro);
      for(let k=0;k<9;k++){
        const u=(k-4)*W/4;
        perfil(...P(u,-.37,H*.78+.91),1,1,.075,.27,n+k,veios);
      }
      bloco(...P(0,-.37,H*.78+1.17),W+.54,.12,.11,t,veios);
      painel(...P(0,.34,.17),.74,H*.71,t,n+82,true);
    }else{
      const W=.81+.25*a(n+19);
      bloco(...P(0,0,0),1.46,.69,.15,t,veios,true);
      for(const s of [-1,1])bloco(...P(s*(W-.15),0,.13),.14,.30,.36,t,madeira);
      bloco(...P(0,0,.46),W,.42,.35,t,madeira);
      bloco(...P(0,-.38,.54),W*.95,.23,.13,t,ouro);
      for(let k=0;k<14;k++){
        const u=(k-6.5)*W*.121;
        bloco(...P(u,-.52,.664),W*.051,.114,.027,t,["#cbc0bd","#f6dfcf"]);
        if(k%7!==2&&k%7!==6)bloco(...P(u+.024,-.447,.685),W*.022,.10,.018,t,madeira);
      }
      for(let i=0;i<9;i++){
        const u=(i-4)*W*.181,h=.38+.11*(4-Math.abs(i-4))+.12*a(n+i+11);
        perfil(...P(u,.21,.76),1,1,.101,h,n+i,ouro);
        bloco(...P(u,.21,.76+h),.065,.065,.035,t,[ouro[i%5],ouro[3]]);
      }
      for(const s of [-1,1]){
        const u=s*(W+.83);
        bloco(...P(u,.02,0),.32,.41,.15,t,madeira,true);
        painel(...P(u,0,.14),.28,.63+.36*a(n+s+79),t+s*.36,n+s,true);
      }
    }
  }
  for(let i=0;i<142&&mosaicos.length<24;i++){
    const n=135540+i*17,x=1.1+25.8*a(n),y=1.1+15.8*a(n+1);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,.52)===undefined||mosaicos.some(([X,Y])=>Math.hypot(x-X,y-Y)<1.70))continue;
    const h=baseSolidaJardim(c,x,y);
    mosaicos.push([x,y,h]);
    const t=a(n+2)*tau,R=.21+.16*a(n+3);
    const fundo=(j:number,r:number):P=>{
      const k=t+j*tau/8,X=x+Math.cos(k)*r,Y=y+Math.sin(k)*r;
      return [X,Y,baseSolidaJardim(c,X,Y)+.010];
    };
    for(let k=0;k<8;k++){
      if(a(n+21+k)<.14)continue;
      tri(fundo(k,R),fundo(k+1,R),fundo(k+.5,R*.21),vidro[(i+k)%6]);
      tri(fundo(k,R),fundo(k+1,R),fundo(k+.5,R*1.14),ouro[k%5]);
    }
  }
  // Roseta de salão quebrada, assentada ponto a ponto; setores inteiros
  // só aparecem onde o campo tem espaço. Não cobre as travessias.
  const fase=a(136911)*tau;
  let rosetas=0;
  for(let j=0;j<36&&rosetas<2;j++){
    const n=136902+j*17,x=4+20*a(n),y=3+12*a(n+1),R=1.20+.34*a(n+5);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,R+.18)===undefined||c.obstaculos.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+R+.16))continue;
    if(mosaicos.some(([X,Y])=>Math.hypot(x-X,y-Y)<R+.47))continue;
    rosetas++;
    const terra=(k:number,r:number):P=>{
      const t=fase+k*tau/24,X=x+Math.cos(t)*r,Y=y+Math.sin(t)*r;
      return [X,Y,baseSolidaJardim(c,X,Y)+.014];
    };
    for(let k=0;k<24;k++){
      if(a(n+91+Math.floor(k/2))<.20)continue;
      const rr=R*(k%2?.66:.94),rr2=R*(k%2?.94:.66);
      const A=terra(k,R*.17),B=terra(k+1,R*.17),C=terra(k,rr),D=terra(k+1,rr2);
      tri(A,C,D,vidro[Math.floor(k/2)%6]);tri(A,D,B,k%2?vidro[3]:madeira[1]);
      tri(terra(k,R*.95),terra(k,R),terra(k+1,R*.96),ouro[k%5]);
      tri(terra(k,R),terra(k+1,R),terra(k+1,R*.96),ouro[(k+1)%5]);
    }
    mosaicos.push([x,y,baseSolidaJardim(c,x,y)]);
  }
  for(const o of c.obstaculos){
    const h=baseSolidaJardim(c,o.x,o.y),r=Math.min(o.r*.84,.58),n=137200+o.i*13,t=o.i*.77;
    bloco(o.x,o.y,h,r,r*.86,.19,t,veios,true);
    bloco(o.x,o.y,h+.17,r*.91,r*.73,.26+r*.26,t,madeira);
    bloco(o.x,o.y,h+.40+r*.26,r*.85,r*.75,.07,t,ouro);
    if(o.r>.4)painel(o.x,o.y,h+.44+r*.26,.43,.40+a(n)*.32,t,n,true);
  }
  return {faces,bases,apoios,mosaicos};
}