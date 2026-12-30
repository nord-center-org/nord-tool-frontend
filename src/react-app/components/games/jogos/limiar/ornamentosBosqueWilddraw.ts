import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;luz:boolean};
const familias=["dossel-da-laje","corredor-dos-pendoes","jardim-da-bruma"] as const;
const casca=["#574535","#735440","#8d6c50","#685747","#485748"];
const laje=["#5c7567","#73907c","#8aa391","#4c665b","#586f65"];
const folhas=["#38674e","#62874d","#83a34f","#9fb365","#557b52"];
const tau=2*Math.PI;

export function relictosDoBosque(c:CampoPartidaWilddraw){
  const faces:Face[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:typeof familias[number]}[]=[];
  const ancoras:P[]=[],brotos:P[]=[];
  const a=c.acaso;
  const tri=(p:P,q:P,r:P,cor:string,luz=false)=>faces.push({p:[p,q,r],cor,luz});
  function ligar(A:P[],B:P[],pal:string[]){
    for(let i=0;i<A.length;i++){
      const j=(i+1)%A.length,col=pal[i%pal.length];
      tri(A[i],B[i],A[j],col);tri(A[j],B[i],B[j],col);
    }
  }
  function ramo(pontos:P[],raio:number,pal=casca,ponta=.16){
    let prev:P[]|undefined;
    pontos.forEach(([x,y,z],i)=>{
      const A=pontos[Math.max(0,i-1)],B=pontos[Math.min(pontos.length-1,i+1)];
      const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],h=Math.hypot(dx,dy),d=Math.hypot(h,dz)||1;
      const ux=h>1e-6?-dy/h:1,uy=h>1e-6?dx/h:0;
      const r=raio*(1-(1-ponta)*i/(pontos.length-1));
      const cur=Array.from({length:8},(_,k):P=>{
        const t=tau*k/8,f=r*(k%2?.88:1),u=Math.cos(t)*f,v=Math.sin(t)*f;
        return [x+ux*u+uy*dz/d*v,y+uy*u-ux*dz/d*v,z+h/d*v];
      });
      if(prev)ligar(prev,cur,pal);
      if(i===pontos.length-1)for(let j=0;j<8;j++)tri(cur[j],cur[(j+1)%8],pontos[i],pal[j%pal.length]);
      prev=cur;
    });
  }
  function folha(b:P,t:number,l:number,n:number,pendente:boolean){
    const [x,y,z]=b,u=Math.cos(t),v=Math.sin(t),w=l*(.22+.13*a(n));
    const meio:P=[x+u*l*.38,y+v*l*.38,z+(pendente?-.27:.50)*l];
    const ponta:P=[x+u*l*.77,y+v*l*.77,z+(pendente?-.72:.13)*l];
    const uma:P=[meio[0]-v*w,meio[1]+u*w,meio[2]-.095*l];
    const outra:P=[meio[0]+v*w,meio[1]-u*w,meio[2]-.095*l];
    const j=Math.floor(a(n+1)*5);
    tri(b,uma,meio,folhas[j]);tri(b,meio,outra,folhas[(j+2)%5]);
    tri(meio,uma,ponta,folhas[j]);tri(meio,ponta,outra,folhas[(j+2)%5]);
  }
  function broto(x:number,y:number,z:number,n:number,esc:number){
    const h=esc*(.59+.3*a(n)),topo:P=[x+esc*.12,y,z+h];
    ramo([[x,y,z-.04],[x,y,z+h*.40],topo],esc*.17);
    for(let j=0;j<5;j++)folha([x+esc*.10,y,z+h*(.63+j*.08)],a(n+2)*tau+j*2.4,esc*(.49+.28*a(n+j)),n+10+j,false);
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=93200+613*i,tipo=familias[(Math.floor(a(93195)*3)+i)%3];
    const rx=3.25,ry=1.35,j=Math.floor(a(n)*5),candidatos=[6,10,14,18,22];
    let pos:{x:number;y:number}|undefined;
    for(const dist of [1.51,2.37]){
      const y=(i?18:0)+lado*dist;
      const x=candidatos.slice(j).concat(candidatos.slice(0,j)).map(v=>v+(a(n+2)-.5)*.62).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){pos={x,y};break;}
    }
    if(!pos)continue;
    const {x,y}=pos,z=baseSolidaJardim(c,x,y),espelho=a(n+5)<.5?-1:1;
    const P=(u:number,v:number,h:number):P=>[x+u*espelho,y+v*lado,z+h];
    const solo=(u:number,v:number):P=>{
      const [xx,yy]=P(u,v,0),p:P=[xx,yy,baseSolidaJardim(c,xx,yy)-.11];
      ancoras.push(p);
      return p;
    };
    function pender(B:P[],semente:number,tamanho:number){
      ramo(B,.049,["#596c45","#65754b","#8e855a"]);
      for(let k=0;k<B.length;k++)for(const t of [0,Math.PI])folha(B[k],t+a(semente+k)*1.25,tamanho*(.5+.5*a(semente+k+2)),semente+k,true);
    }
    bases.push({x,y,rx,ry,tipo});
    if(tipo==="dossel-da-laje"){
      const H=2.0+.36*a(n+11);
      for(const s of [-1,1]){
        ramo([solo(s*2.38,.14),P(s*2.22,.11,.62),P(s*1.96,-.26,H*.66),P(s*1.38,-.04,H+.39)],.58,casca,.68);
        for(let j=0;j<3;j++)ramo([P(s*2.23,.11,.45),P(s*(2.22-j*.1),.41+j*.24,.16),solo(s*(2.77-j*.56),.55+j*.22)],.19);
      }
      const plano=a(n+19)*.26-.13,N=15;
      const anel=(r:number,h:number)=>Array.from({length:N},(_,k)=>{
        const t=k*tau/N,w=r*(.80+.24*a(n+20+k));
        return P(Math.cos(t)*2.34*w,Math.sin(t)*.92*w,h+plano*Math.cos(t)+.12*a(n+38+k));
      });
      const baixo=anel(.87,H),meio=anel(1,H+.26),alto=anel(.84,H+.57);
      ligar(baixo,meio,laje);ligar(meio,alto,laje);
      for(let k=0;k<N;k++){
        tri(alto[k],alto[(k+1)%N],P(0,0,H+.61),laje[k%5]);
        tri(baixo[k],P(0,0,H-.06),baixo[(k+1)%N],laje[(k+2)%5]);
      }
      for(let k=0;k<8;k++){
        const u=-1.56+k*.43,v=(a(n+80+k)-.5)*.78,q=.47+.68*a(n+90+k);
        pender([P(u,v,H+.17),P(u+.14,v,H-.32),P(u+.24,v+.16,H-q)],n+100+k,.46);
      }
    }else if(tipo==="corredor-dos-pendoes"){
      for(let k=0;k<3;k++){
        const u=-1.9+k*1.78,v=(a(n+k*14)-.5)*.44,H=.97+.43*k+.28*a(n+k+5);
        const B=P(u+.33,v+.13,H);
        ramo([solo(u,v),P(u-.24,v+.21,H*.40),P(u+.12,v-.14,H*.81),B,P(u+1.10,v-.08,H+.13)],.33,casca,.30);
        for(let j=0;j<4;j++){
          const f=j*.225,W=u+.39+f,Q=(.25+.30*a(n+4+k*13+j))*H;
          pender([P(W,v+.12-f*.19,H+.025),P(W+.11,v-.10,H-Q*.47),P(W+.20,v-.17,H-Q)],n+k*17+j,.51);
        }
        ramo([P(u-.14,v+.14,.32),P(u-.49,v+.53,.11),solo(u-.73,v+.77)],.13);
      }
    }else{
      const H=1.15+a(n+14)*.46;
      ramo([solo(-1.76,.21),P(-1.18,.24,.41),P(-.43,.12,H*.84),P(.37,.13,H)],.62,casca,.48);
      ramo([solo(1.67,.03),P(1.31,.24,.48),P(.84,.17,H*.90),P(.37,.13,H)],.43,casca,.59);
      const espiral:P[]=Array.from({length:29},(_,k)=>{
        const f=k/28,t=f*tau*1.40,r=.80*(1-f)+.09;
        return P(.20+r*Math.cos(t),-.04+f*.21,H+r*Math.sin(t));
      });
      ramo(espiral,.26,laje,.31);
      for(let j=0;j<12;j++){
        const u=(j-5.5)*.38,v=(a(n+120+j)-.5)*.71,q=j%3;
        const [x1,y1,z1]=P(u,v,H*.69);
        if(Math.abs(u)<.61){
          const b=espiral[3+j];
          broto(...b,n+j,.46);
        }else{
          const b=solo(u,v);broto(...b,n+j,.53+q*.13);
        }
        const t=.18+a(n+45+j)*.28;
        if(j%2===0&&Math.abs(u)<.57){
          const B:P=[x1,y1,z1-t*.31],C:P=[x1+.12,y1,z1-.20-t*.56];
          pender([P(.36,.14,H),B,C],n+j,.40);
        }
      }
    }
  }
  for(let i=0;i<171&&brotos.length<24;i++){
    const n=95002+i*17,x=1+26*a(n),y=1+16*a(n+1);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,.41)===undefined||brotos.some(([u,v])=>Math.hypot(x-u,y-v)<1.65))continue;
    const h=baseSolidaJardim(c,x,y);brotos.push([x,y,h]);
    broto(x,y,h,n,.22+.20*a(n+3));
    // Rosetas de samambaia e musgo: volume baixo e cada folha segue o piso.
    for(let k=0;k<12;k++){
      const t=k*2.4+n,u=Math.cos(t),v=Math.sin(t),r=.10+.41*a(n+30+k);
      const X=x+u*r,Y=y+v*r;
      if(c.classe(X,Y)!=="terra"||c.solo(X,Y,.08)===undefined)continue;
      const z=baseSolidaJardim(c,X,Y)+.01,L=.16+.24*a(n+k+65);
      folha([X,Y,z],t,L,n+k+10,false);
      folha([X,Y,z],t+.48,L*.81,n+k+13,false);
      if(k%4===0)broto(X,Y,z,n+k,.25+.11*a(n+k+71));
    }
  }
  for(const o of c.obstaculos){
    const z=baseSolidaJardim(c,o.x,o.y),r=Math.min(o.r,.56),h=.47+.49*a(98003+o.i);
    ramo([[o.x,o.y,z-.085],[o.x-r*.12,o.y,z+h*.54],[o.x+r*.27,o.y,z+h]],r*.75,casca,.32);
    for(let k=0;k<5;k++)folha([o.x+r*.22,o.y,z+h*(.66+k*.07)],k*2.4,r*1.15,98070+o.i*7+k,true);
  }
  return {faces,bases,ancoras,brotos};
}