import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;luz:boolean};
const familias=["valvas-da-matriarca","jardim-de-gorgonias","alfandega-das-anforas"] as const;
const nacre=["#fae8da","#dcb6c2","#af80ad","#d8cce4","#f0cdb9","#c6e1df"];
const ceramica=["#8baed2","#becbdf","#dde2dc","#688aad","#b59dc5"];
const rosa=["#d7738f","#ba628a","#f0a8a2","#b663b2","#e68683"];
const rocha=["#708f93","#9eaeaf","#7d9baa","#a4b9b3"];
const tau=Math.PI*2;

export function estruturasDoRecife(c:CampoPartidaWilddraw){
  const faces:Face[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:typeof familias[number]}[]=[];
  const raizes:P[]=[],colheitas:P[]=[],a=c.acaso;
  const tri=(p:P,q:P,r:P,cor:string,luz=false)=>faces.push({p:[p,q,r],cor,luz});
  function pele(A:P[],B:P[],pal:string[],luz=false,fechar=true){
    for(let k=0;k<A.length-(fechar?0:1);k++){
      const j=(k+1)%A.length,col=pal[k%pal.length];
      tri(A[k],B[k],B[j],col,luz);tri(A[k],B[j],A[j],col,luz);
    }
  }
  function tubo(pts:P[],r:number,pal:string[],fim=.22){
    let ant:P[]|undefined;
    pts.forEach(([x,y,h],i)=>{
      const A=pts[Math.max(0,i-1)],B=pts[Math.min(pts.length-1,i+1)];
      const u=B[0]-A[0],v=B[1]-A[1],w=B[2]-A[2],g=Math.hypot(u,v),d=Math.hypot(g,w)||1;
      const ex=g?-v/g:1,ey=g?u/g:0;
      const cur=Array.from({length:7},(_,k):P=>{
        const t=tau*k/7,f=r*(1-(1-fim)*i/(pts.length-1)),X=Math.cos(t)*f,Y=Math.sin(t)*f;
        return [x+ex*X+ey*w/d*Y,y+ey*X-ex*w/d*Y,h+g/d*Y];
      });
      if(ant)pele(ant,cur,pal);
      if(i===pts.length-1)for(let j=0;j<7;j++)tri(cur[j],cur[(j+1)%7],pts[i],pal[j%pal.length]);
      ant=cur;
    });
  }
  function perola(x:number,y:number,z:number,R:number){
    const m=(t:number)=>Array.from({length:12},(_,j):P=>[x+R*Math.sin(t)*Math.cos(j*tau/12),y+R*Math.sin(t)*Math.sin(j*tau/12),z+R*Math.cos(t)]);
    for(let j=0;j<6;j++)pele(m(Math.PI*j/6),m(Math.PI*(j+1)/6),j<2?["#fff2de","#efe3e9"]:nacre,j===1);
  }
  // Duas valvas estriadas compartilham uma dobradiça assentada no fundo.
  function valva(x:number,y:number,z:number,W:number,D:number,H:number,t:number,s:number,n:number){
    const rows:P[][]=[],pal=nacre;
    for(let i=0;i<7;i++){
      const f=i/6;
      rows.push(Array.from({length:25},(_,j):P=>{
        const u=j/24,onda=(j%2?.93:1.05)+.04*a(n+j),alfa=(u-.5)*Math.PI;
        const X=Math.sin(alfa)*W*(.11+.89*f)*onda,Y=s*D*(.16+.84*f)*(.57+.43*Math.cos(alfa));
        return [x+X*Math.cos(t)-Y*Math.sin(t),y+X*Math.sin(t)+Y*Math.cos(t),z+H*f*(.32+.68*Math.cos(alfa))+(j%2?.020:0)*f];
      }));
    }
    for(let i=0;i<6;i++)pele(rows[i],rows[i+1],pal,false,false);
    const E=rows[6],e=E.map(([X,Y,Z]):P=>[X,Y,Z-.044]);
    pele(E,e,pal,false,false);
    for(let j=0;j<25;j+=4)if(j+1<25)tubo([rows[1][j],rows[3][j],rows[6][j]],W*.021,["#eacbd2","#f6ede0"],.61);
  }
  function gorgonia(x:number,y:number,z:number,H:number,t:number,n:number){
    const u=Math.cos(t),v=Math.sin(t);
    const p=(D:number,Q:number,h:number):P=>[x+D*u-Q*v,y+D*v+Q*u,z+h];
    tubo([p(0,0,-.085),p(.04,0,H*.29),p(-.05,.02,H*.60),p(.12,0,H)],H*.080,rosa,.30);
    for(const s of [-1,1])for(let k=0;k<4;k++){
      const f=k*.12,len=H*(.29+.12*a(n+k+15)-f*.36),b=H*(.33+f);
      const B=p(s*len*.55,.045,b+len*.49),C=p(s*len,.07,b+len*1.35);
      tubo([p(0,0,b),B,C],H*.047,rosa);
      for(let j=0;j<3;j++){
        const U=p(s*len*(.55+j*.15),.045+j*.006,b+len*(.49+j*.27));
        const V=p(s*len*(.66+j*.18),.07+j*.025,b+len*(.91+j*.30));
        tubo([U,V],H*.021,rosa,.48);
      }
    }
  }
  function anfora(x:number,y:number,z:number,r:number,H:number,n:number){
    const M=24,cicatriz=Math.floor(a(n)*M),torto=.26*(a(n+1)-.5);
    const aneis=[.50,.68,.97,1,.73,.43,.59].map((r0,i)=>Array.from({length:M},(_,k):P=>{
      const f=i/6,t=tau*k/M,R=r*r0*(1+.042*Math.sin(k*2.9));
      return [x+R*Math.cos(t)+f*torto,y+R*Math.sin(t),z+H*f+((i>3&&Math.abs(k-cicatriz)<2)?-H*.24:0)];
    }));
    for(let i=0;i<6;i++){
      const pal=i===1||i===4?["#5b83ad","#77a9c5","#6f96bb"]:ceramica;
      pele(aneis[i],aneis[i+1],pal);
    }
    const topo=aneis[6],dentro=topo.map(([X,Y,Z]):P=>[x+(X-x)*.85,y+(Y-y)*.85,Z-.025]);
    pele(topo,dentro,nacre);
    pele(dentro,aneis[4].map(([X,Y,Z]):P=>[x+(X-x)*.36,y+(Y-y)*.36,Z]),["#62748c","#8594a8"]);
    for(const s of [-1,1])tubo([[x+s*r*.41,y,z+H*.86],[x+s*r*.87,y,z+H*.82],[x+s*r*1.12,y,z+H*.68],[x+s*r*.72,y,z+H*.53]],r*.115,ceramica,.88);
  }
  const grande=(x:number,y:number,z:number,R:number,n:number)=>{
    const A=Array.from({length:10},(_,j):P=>{
      const t=j*tau/10,r=R*(.83+.22*a(n+j)); const X=x+r*Math.cos(t),Y=y+r*Math.sin(t)*.78;
      return [X,Y,baseSolidaJardim(c,X,Y)-.095];
    });
    const B=A.map(([X,Y],i):P=>[x+(X-x)*.90,y+(Y-y)*.86,z+R*(.27+.13*a(n+30+i))]);
    const C=B.map(([X,Y,Z]):P=>[x+(X-x)*.79,y+(Y-y)*.80,Z+.058]);
    pele(A,B,rocha);pele(B,C,rocha);
    for(let i=1;i<C.length-1;i++)tri(C[0],C[i],C[i+1],rocha[(i+1)%4]);
    raizes.push(...A);
  };
  for(const [i,lado] of [-1,1].entries()){
    const n=115010+i*541,tipo=familias[(Math.floor(a(115003)*3)+i)%3],rx=3.10,ry=1.23;
    const cand=[6,10,14,18,22],j=Math.floor(a(n)*5);
    let pos:{x:number;y:number}|undefined;
    for(const dist of [1.40,2.23]){
      const y=(i?18:0)+lado*dist;
      const x=cand.slice(j).concat(cand.slice(0,j)).map(v=>v+(a(n+2)-.5)*.72).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){pos={x,y};break;}
    }
    if(!pos)continue;
    const {x,y}=pos,z=baseSolidaJardim(c,x,y),t=(a(n+4)-.5)*.61;
    bases.push({x,y,rx,ry,tipo});
    if(tipo==="valvas-da-matriarca"){
      const w=1.17+.40*a(n+5);
      grande(x,y,z,.87,n);
      const h=z+.30;
      valva(x,y,h,w,1.07,1.15+a(n+7)*.46,t,lado,n+7);
      valva(x,y,h,w,.88,.26,t,-lado,n+15);
      tubo([[x,y,z+.14],[x,y,h+.085]],.23,rocha,.81);
      perola(x,y,h+.37,.32+.10*a(n+95));
      for(let j=0;j<5;j++){const X=x+(j-2)*.68,Y=y-lado*.48;gorgonia(X,Y,baseSolidaJardim(c,X,Y),.39+a(n+j+19)*.29,t+j*.33,n+j*3);}
    }else if(tipo==="jardim-de-gorgonias"){
      for(let k=0;k<6;k++){
        const X=x+(k-2.5)*.89,Y=y+lado*(.54*Math.cos(k*.87+t)+(a(n+11+k)-.5)*.52),Z=baseSolidaJardim(c,X,Y),r=.40+.19*a(n+22+k);
        grande(X,Y,Z,r,n+18+k);
        const H=.53+.89*a(n+45+k);
        gorgonia(X,Y,Z+r*.31,H,t+.51*k,n+k*17);
        gorgonia(X-.26,Y+.16,Z+r*.16,H*.63,t+.37*k,n+k*13);
        if(k%2===1)perola(X,Y-.19,Z+r*.37,.09);
      }
    }else{
      for(let k=0;k<4;k++){
        const X=x+(k-1.5)*1.22,Y=y+lado*(.62*Math.sin(k*1.32+t)+(a(n+17+k)-.5)*.44),Z=baseSolidaJardim(c,X,Y);
        const r=.28+.25*a(n+23+k);
        grande(X,Y,Z,r*.95,n+k+36);
        anfora(X,Y,Z+.092,r,.57+.74*a(n+46+k),n+k*21);
        gorgonia(X-r*.63,Y+.24,Z,.37+a(n+78+k)*.37,t+k*.73,n+8+k);
      }
      for(let k=0;k<3;k++){
        const X=x+(k-1)*.75,Y=y-.91,Z=baseSolidaJardim(c,X,Y);
        valva(X,Y,Z-.029,.27,.24,.13,t,k%2?-1:1,n+k+91);
      }
    }
  }
  for(let i=0;i<190&&colheitas.length<22;i++){
    const n=121302+i*17,x=1+26*a(n),y=1+16*a(n+1);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,.50)===undefined||colheitas.some(([X,Y])=>Math.hypot(x-X,y-Y)<1.78))continue;
    const z=baseSolidaJardim(c,x,y);
    colheitas.push([x,y,z]);
    for(let j=0;j<4;j++){
      const t=j*2.4+a(n+6)*tau,X=x+.29*Math.cos(t),Y=y+.29*Math.sin(t),Z=baseSolidaJardim(c,X,Y);
      if(c.classe(X,Y)!=="terra"||c.solo(X,Y,.14)===undefined)continue;
      if(j%2===0)gorgonia(X,Y,Z,.23+.29*a(n+19+j),t,n+j*11);
      else valva(X,Y,Z-.032,.17,.21,.13,t,1,n+j);
    }
  }
  // A margem tem agrupamentos próprios, sem mudar a largura do canal.
  if(!c.aberto)for(let j=0;j<44;j++){
    const n=123401+j*13,along=1.1+(c.horizontal?25.8:15.8)*a(n),s=j%2?-1:1;
    const centro=c.horizontal?-c.secao(along,0).banda:-c.secao(0,along).banda;
    const d=c.margem+.42+.42*a(n+1),x=c.horizontal?along:centro+s*d,y=c.horizontal?centro+s*d:along;
    if(c.secao(x,y).ponte<2.56||c.solo(x,y,.27)===undefined||limiteVisualJardim(c,x,y)<.26)continue;
    const z=baseSolidaJardim(c,x,y),t=a(n+12)*tau;
    valva(x,y,z-.033,.22+.09*a(n+7),.19,.12,t,s,n);
    if(j%3!==0)gorgonia(x,y,z,.21+.29*a(n+8),t+.8,n);
    if(j%5===0)perola(x,y,z+.057,.064);
  }
  for(const o of c.obstaculos){
    const z=baseSolidaJardim(c,o.x,o.y),r=Math.min(o.r*.85,.62);
    grande(o.x,o.y,z,r,124000+o.i);
    gorgonia(o.x,o.y,z+r*.32,.33+r*.67,o.i*2.4,124910+o.i);
  }
  return {faces,bases,raizes,colheitas};
}