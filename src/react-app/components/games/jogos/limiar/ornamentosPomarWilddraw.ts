import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;luz:boolean};
const familias=["espaldeira-das-peras","aqueduto-da-serpe","prensa-das-aduelas"] as const;
const folha=["#355c42","#588349","#81a459","#a8be68","#608652"];
const madeira=["#5c4331","#876443","#a57a4e","#704b38"];
const calcario=["#869487","#a9ac94","#bdba9f","#707f6f"];
const cobre=["#77714d","#b48b57","#ce9b5e","#6e7959"];
const fruta=["#d4bc66","#ebcc73","#b79637","#cf9453","#dfad57"];
const tau=2*Math.PI;

export function pomaresCelestes(c:CampoPartidaWilddraw){
  const faces:Face[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:string}[]=[];
  const apoios:P[]=[],flores:P[]=[],a=c.acaso;
  const tri=(p:P,q:P,r:P,cor:string,luz=false)=>faces.push({p:[p,q,r],cor,luz});
  function pele(A:P[],B:P[],pal:string[]){
    for(let k=0;k<A.length;k++){
      const j=(k+1)%A.length;
      tri(A[k],B[k],A[j],pal[k%pal.length]);tri(A[j],B[k],B[j],pal[k%pal.length]);
    }
  }
  function tubo(pts:P[],raio:number,pal:string[],ponta=.46){
    let ant:P[]|undefined;
    pts.forEach(([x,y,z],i)=>{
      const A=pts[Math.max(0,i-1)],B=pts[Math.min(i+1,pts.length-1)];
      const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],m=Math.hypot(dx,dy),D=Math.hypot(m,dz)||1;
      const u=m>1e-6?-dy/m:1,v=m>1e-6?dx/m:0;
      const cur=Array.from({length:7},(_,j):P=>{
        const t=tau*j/7,r=raio*(1-(1-ponta)*i/(pts.length-1)),co=Math.cos(t)*r,si=Math.sin(t)*r;
        return [x+u*co+v*dz/D*si,y+v*co-u*dz/D*si,z+m/D*si];
      });
      if(ant)pele(ant,cur,pal);
      if(i===pts.length-1)for(let k=1;k<6;k++)tri(cur[0],cur[k],cur[k+1],pal[k%pal.length]);
      ant=cur;
    });
  }
  function bloco(x:number,y:number,z:number,w:number,d:number,h:number,t:number,pal:string[],chao=false){
    const contorno=[[-.82,-1],[.82,-1],[1,-.8],[1,.8],[.82,1],[-.82,1],[-1,.8],[-1,-.8]];
    const anel=(r:number,H:number,pe=false)=>contorno.map(([u,v]):P=>{
      const X=x+r*(w*u*Math.cos(t)-d*v*Math.sin(t)),Y=y+r*(w*u*Math.sin(t)+d*v*Math.cos(t));
      const Z=pe&&chao?baseSolidaJardim(c,X,Y)-.101:H;
      if(pe&&chao)apoios.push([X,Y,Z]);
      return [X,Y,Z];
    });
    const B=anel(.94,z,true),M=anel(1,z+h*.70),T=anel(.89,z+h);
    pele(B,M,pal);pele(M,T,pal);
    for(let k=1;k<7;k++)tri(T[0],T[k],T[k+1],pal[1]);
  }
  function ramo(p:P,t:number,L:number,n:number){
    const [x,y,z]=p,u=Math.cos(t),v=Math.sin(t);
    const A:P=[x+u*L*.59-v*L*.23,y+v*L*.59+u*L*.23,z+L*.23];
    const B:P=[x+u*L*.56+v*L*.25,y+v*L*.56-u*L*.25,z+L*.31];
    const M:P=[x+u*L*.58,y+v*L*.58,z+L*.42],E:P=[x+u*L,y+v*L,z+L*.11];
    const k=Math.floor(a(n)*5);
    tri(p,A,M,folha[k]);tri(p,M,B,folha[(k+2)%5]);tri(M,A,E,folha[k]);tri(M,E,B,folha[(k+2)%5]);
  }
  function pera(p:P,r:number){
    const [x,y,z]=p,N=9;
    const m=[0,.16,.53,.83,1].map((f,i)=>Array.from({length:N},(_,k):P=>{
      const t=tau*k/N,w=[.04,.74,1,.55,.09][i]*r;
      return [x+w*Math.cos(t),y+w*Math.sin(t),z-r*2.27*f];
    }));
    for(let i=0;i<m.length-1;i++)pele(m[i],m[i+1],fruta);
  }
  function campanula(x:number,y:number,z:number,H:number,n:number){
    const X=x+.12*H,Y=y-.17*H,Z=z+H;
    tubo([[x,y,z-.05],[x,y,z+.42*H],[X,Y,Z]],H*.083,folha);
    const bell=(r:number,p:number)=>Array.from({length:15},(_,k):P=>{
      const t=tau*k/15,w=r*H*(.91+.14*Math.cos(5*t));
      return [X+w*Math.cos(t),Y+w*Math.sin(t),Z+p*H+.03*H*Math.cos(5*t)];
    });
    const pal=["#9c6db8","#b17ebc","#d1a8d6","#ca9fd0"];
    pele(bell(.07,0),bell(.18,-.16),pal);pele(bell(.18,-.16),bell(.32,-.34),pal);
    ramo([x,y,z+.29*H],a(n)*tau,H*.80,n);
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=141210+i*563,tipo=familias[(Math.floor(a(141200)*3)+i)%3],rx=3.10,ry=1.22;
    const xs=[6,10,14,18,22],j=Math.floor(a(n)*5);
    let pos:{x:number;y:number}|undefined;
    for(const d of [1.41,2.29]){
      const y=(i?18:0)+lado*d;
      const x=xs.slice(j).concat(xs.slice(0,j)).map(v=>v+(a(n+6)-.5)*.66).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){pos={x,y};break;}
    }
    if(!pos)continue;
    const {x,y}=pos,z=baseSolidaJardim(c,x,y),inv=a(n+5)>.5?1:-1;
    const P=(u:number,v:number,h:number):P=>[x+u*inv,y+v*lado,z+h];
    const chao=(u:number,v:number):P=>{const [X,Y]=P(u,v,0),p:P=[X,Y,baseSolidaJardim(c,X,Y)-.087];apoios.push(p);return p;};
    bases.push({x,y,rx,ry,tipo});
    if(tipo==="espaldeira-das-peras"){
      for(const s of [-1,1]){
        bloco(...P(s*2.38,.11,0),.25,.26,.15,0,calcario,true);
        tubo([chao(s*2.38,.11),P(s*2.38,.11,1.65)],.11,madeira,.88);
      }
      for(let j=0;j<3;j++){
        const h=.57+j*.46;
        tubo([P(-2.38,.11,h),P(0,.11,h-.067),P(2.38,.11,h)],.036,madeira,.96);
      }
      for(const s of [-1,1]){
        const u=s*.99,H=1.38+a(n+s+10)*.36;
        tubo([chao(u,0),P(u+.10,0,.56),P(u-.06,-.02,H)],.16,madeira,.40);
        for(let j=0;j<3;j++)for(const v of [-1,1]){
          const h=.60+j*.43,L=.52+.29*a(n+29+j*15+v+s);
          const b=P(u+v*L,-.18,h+.093);
          tubo([P(u,0,h),P(u+v*.30,-.15,h-.06),b],.066,madeira,.32);
          for(let k=0;k<9;k++){
            const f=(k+.6)/9;
            ramo(P(u+v*f*L,-.13+(a(n+k+29)-.5)*.36,h-.015+f*.11),k*2.4+.4*s,.29+.18*a(n+k*3),n+k);
          }
          pera(b,.099+.018*a(n+j+5));
          pera(P(u+v*L*.58,-.16,h-.03),.091);
        }
      }
    }else if(tipo==="aqueduto-da-serpe"){
      const W=.78+.16*a(n+15),H=1.05+.35*a(n+30),D=.44;
      for(const s of [-1,0,1]){
        const u=s*(W*2+.12);
        bloco(...P(u,0,0),.31,.50,.27,0,calcario,true);
        for(let i=0;i<3;i++)bloco(...P(u,0,.25+i*.20),.25,.42,.19,0,calcario);
      }
      for(const s of [-1,1]){
        const centro=s*(W+.06);
        for(let k=0;k<=8;k++){
          const t=Math.PI*k/8,r=W+.067;
          bloco(...P(centro+r*Math.cos(t),0,.72+(H-.69)*Math.sin(t)),.164,D,.24,0,calcario);
        }
        for(let k=0;k<6;k++){
          const u=centro+(k-2.5)*W*.32;
          const f=Math.abs(u-centro)/W;
          const arco=.71+(H-.69)*Math.sqrt(Math.max(0,1-f*f));
          bloco(...P(u,0,arco+.14),W*.175,.42,H+.35-(arco+.14),0,calcario);
        }
      }
      bloco(...P(0,0,H+.335),2*W+.21,.46,.12,0,calcario);
      for(const s of [-1,1])tubo([P(-2*W-.16,s*.32,H+.46),P(0,s*.32,H+.46),P(2*W+.16,s*.32,H+.46)],.072,calcario,.96);
      for(let k=0;k<6;k++){const u=(k-2.5)*.86;const [X,Y,Z]=chao(u,-.64);campanula(X,Y,Z+.086,.43+.21*a(n+k),n+k);}
    }else{
      const W=1.22+.25*a(n+9),H=1.68+.15*a(n+11);
      bloco(...P(0,0,0),1.94,.75,.21,0,calcario,true);
      for(const s of [-1,1]){
        bloco(...P(s*W,0,.19),.24,.34,.23,0,calcario);
        bloco(...P(s*W,0,.40),.15,.23,H-.39,0,madeira);
        tubo([P(s*W,.04,H-.17),P(s*(W-.48),.06,H+.13)],.082,madeira,.88);
      }
      bloco(...P(0,0,H),W+.29,.29,.25,0,madeira);
      const R=.65+.09*a(n+22),N=18;
      const anel=(r:number,h:number)=>Array.from({length:N},(_,k)=>P(r*Math.cos(k*tau/N),r*Math.sin(k*tau/N)*.74,h));
      pele(anel(R*.88,.21),anel(R,.70),madeira);
      pele(anel(R,.72),anel(R*.90,.76),cobre);
      pele(anel(R*.90,.76),anel(R*.76,.65),madeira);
      const A=anel(R*.76,.65);
      for(let k=0;k<N;k++)tri(A[k],P(0,0,.63),A[(k+1)%N],fruta[k%5]);
      pele(anel(R*.87,.35),anel(R*.88,.42),cobre);
      tubo([P(0,0,.63),P(0,0,H+.38)],.11,madeira,.87);
      tubo(Array.from({length:34},(_,k)=>{const f=k/33,t=tau*f*3.75;return P(.144*Math.cos(t),.144*Math.sin(t),.76+f*(H-.49));}),.038,cobre,.91);
      tubo([P(-.53,0,H+.35),P(.55,0,H+.35)],.060,cobre,.98);
      for(const s of [-1,1]){
        const u=s*(W+.58);
        bloco(...P(u,-.40,0),.26,.37,.14,0,madeira,true);
        for(let j=0;j<4;j++)pera(P(u+(j-1.5)*.10,-.43,.29),.075);
      }
    }
  }
  for(let j=0;j<154&&flores.length<23;j++){
    const n=144010+j*17,x=1+26*a(n),y=1+16*a(n+1);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,.48)===undefined||flores.some(([X,Y])=>Math.hypot(x-X,y-Y)<1.87))continue;
    const z=baseSolidaJardim(c,x,y);flores.push([x,y,z]);
    for(let k=0;k<5;k++){
      const t=k*2.4+n,X=x+.27*Math.cos(t),Y=y+.21*Math.sin(t);
      if(c.classe(X,Y)!=="terra"||c.solo(X,Y,.14)===undefined)continue;
      const Z=baseSolidaJardim(c,X,Y);
      if(k===1||k===3)for(let f=0;f<6;f++)ramo([X,Y,Z+.008],t+f*tau/6,.15+.13*a(n+31+f),n+k+f);
      else campanula(X,Y,Z,.25+.27*a(n+k+30),n+k);
    }
  }
  for(const o of c.obstaculos){
    const z=baseSolidaJardim(c,o.x,o.y),r=Math.min(o.r*.82,.53);
    bloco(o.x,o.y,z,r,r*.80,.17,o.i*.76,calcario,true);
    tubo([[o.x,o.y,z+.11],[o.x+.14,o.y,z+.39],[o.x+.18,o.y,z+.70]],r*.35,madeira);
    for(let k=0;k<7;k++)ramo([o.x+.14,o.y,z+.46+k*.043],k*2.4,r*.94,146000+o.i*13+k);
    pera([o.x+.24,o.y+.13,z+.50],.088);
  }
  return {faces,bases,apoios,flores};
}