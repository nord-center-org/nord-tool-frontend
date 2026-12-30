import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;luz:boolean};
const familias=["coroa-do-anciao","chamine-da-gargula","dorso-da-caldeira"] as const;
const basalto=["#362e30","#554445","#69504c","#473839"];
const vidro=["#33292e","#52323b","#684048","#8a5452"];
const brasa=["#e35b16","#fb9b41","#ed7330","#c54115"];
const enxofre=["#8c6036","#b88a40","#deb963","#f3d480"];
const tau=2*Math.PI;

export function formacoesDaCratera(c:CampoPartidaWilddraw){
  const faces:Face[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:string}[]=[];
  const apoios:P[]=[],jazidas:P[]=[],a=c.acaso;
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

  function fita(A:P[],w:number,cor:string){
    for(let k=0;k<A.length-1;k++){
      const [x,y,z]=A[k],[X,Y,Z]=A[k+1],t=w*(1-k/A.length),d=Math.hypot(X-x,Y-y)||1;
      const u=Math.abs(Z-z)>.04?t:(Y-y)*t/d,v=Math.abs(Z-z)>.04?0:(x-X)*t/d;
      // A double-sided strip broadens along the rock face without adding any light sources.
      tri([x-u,y-v,z],[X-u,Y-v,Z],[x+u,y+v,z],cor,true);
      tri([x+u,y+v,z],[X-u,Y-v,Z],[X+u,Y+v,Z],cor,true);
    }
  }
  function cristal(p:P,h:number,r:number,pal:string[],n:number){
    const [x,y,z]=p,t=n*2.4,dx=Math.cos(t)*r*.56,dy=Math.sin(t)*r*.56;
    const anel=(w:number,H:number,L:number)=>Array.from({length:6},(_,k):P=>{
      const a=t+k*tau/6;
      return [x+w*r*Math.cos(a)+dx*L,y+w*r*Math.sin(a)+dy*L,z+H];
    });
    const A=anel(.65,0,0),B=anel(1,h*.70,.72);
    pele(A,B,pal);
    const T:P=[x+dx,y+dy,z+h];
    for(let k=0;k<B.length;k++)tri(B[k],T,B[(k+1)%B.length],pal[(k+1)%pal.length]);
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=161210+i*563,tipo=familias[(Math.floor(a(161200)*3)+i)%3],rx=3.10,ry=1.11;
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
    const P=(u:number,v:number,h:number):P=>[x+u*inv,y-v,z+h];
    const chao=(u:number,v:number):P=>{const [X,Y]=P(u,v,0),p:P=[X,Y,baseSolidaJardim(c,X,Y)-.087];apoios.push(p);return p;};
    bases.push({x,y,rx,ry,tipo});


    if(tipo==="coroa-do-anciao"){
      const W=1.83+.27*a(n+11),H=.69+.36*a(n+14);
      const raio=(t:number)=>1+.12*Math.sin(3*t+n)+.05*Math.cos(7*t);
      const anel=(r:number,h:number,pe=false)=>Array.from({length:21},(_,k)=>{
        const t=k*tau/21,v=raio(t),p=P(W*r*v*Math.cos(t),r*v*.87*Math.sin(t),h);
        if(pe){p[2]=baseSolidaJardim(c,p[0],p[1])-.091;apoios.push(p);}
        else if(h>H*.55)p[2]+=.14*Math.sin(t*5+n)+.10*Math.sin(t*3);
        return p;
      });
      pele(anel(1,0,true),anel(.83,H*.48),basalto);
      pele(anel(.83,H*.48),anel(.66,H),basalto);
      pele(anel(.66,H),anel(.49,H-.09),["#875047","#70413b","#ab654b","#67423c"]);
      pele(anel(.49,H-.09),anel(.40,.19),basalto);
      const piso=anel(.40,.19);
      for(let k=0;k<piso.length;k++){
        tri(piso[k],P(0,0,.18),piso[(k+1)%piso.length],"#693429");
        if(k%3!==0)fita([piso[k],P(.23*Math.cos(k),.09*Math.sin(k),.197),P(0,0,.198)],.047,brasa[k%4]);
      }
      for(const s of [-1,1]){
        for(let k=0;k<5;k++){
          const u=s*(.32+k*.22),v=-.88+.12*k,h=.24+k*.054;
          fita([P(u,v,h),P(u+.07,v-.005,h+.10),P(u-.03,v+.035,h+.18)],.018,brasa[k%4]);
        }
      }
      for(let k=0;k<4;k++)cristal(P((k-1.5)*.72,.25+a(n+33+k)*.32,.27),.20+.29*a(n+k),.087,vidro,k);
    }else if(tipo==="chamine-da-gargula"){
      const H=1.03+.25*a(n+25),w=.38+.14*a(n+34);
      for(const s of [-1,1]){
        const u=s*.57,h=H*(s===1?1:.74);
        bloco(...P(u,.05,0),w+.18,.51,.28,s*.17,basalto,true);
        const N=11,anel=(r:number,y:number)=>Array.from({length:N},(_,k)=>{
          const t=k*tau/N,R=r*(1+.11*Math.sin(3*t+n+s));
          return P(u+R*Math.cos(t)+(y/h)*s*.12,.04+R*Math.sin(t),y+.07*Math.sin(t*3)*(y/h));
        });
        pele(anel(w,.19),anel(w*.56,h*.68),basalto);
        pele(anel(w*.56,h*.68),anel(w*.66,h),vidro);
        pele(anel(w*.66,h),anel(w*.38,h-.064),vidro);
        pele(anel(w*.38,h-.064),anel(w*.31,h*.72),basalto);
        for(let k=0;k<5;k++){
          const f=k/5,L=.60+f*1.28;
          const A=P(u,-.13,.52+f*.19),B=P(u+s*L,-.41+f*.09,.15+f*.50),C=P(u+s*(L-.30),.42-.06*f,.21+f*.50);
          const M=P(u+s*L*.51,.17,.36+.60*f);
          tri(A,B,M,basalto[k%4]);tri(A,M,C,vidro[k%4]);tri(B,C,M,basalto[(k+1)%4]);
          tubo([A,M,B],.041,basalto,.47);
          if(k%2===0)tubo([chao(u+s*L*.50,.14),M],.05,basalto,.48);
        }
      }
    }else{
      const T=.84+.32*a(n+10);
      const elev=(u:number)=>.44+.32*Math.sin(Math.PI*(u+2.4)/4.8);
      // A broken ridge of separate obsidian scutes, like the caldera crocodile's back.
      for(let k=0;k<8;k++){
        const u=(k-3.5)*.59,v=.19*Math.sin(k*1.33+n),h=elev(u)*T;
        bloco(...P(u,v,0),.37,.47,.17,0,basalto,true);
        const A=P(u-.29,v-.38,.10),B=P(u+.28,v-.36,.12),C=P(u+.32,v+.39,.13),D=P(u-.27,v+.36,.15);
        const M=P(u+.04,v-.06,h),E=P(u-.15,v+.08,h*.78);
        tri(A,B,M,vidro[2]);tri(B,C,M,vidro[1]);tri(C,E,M,vidro[3]);tri(C,D,E,vidro[0]);tri(D,A,E,vidro[1]);tri(A,M,E,vidro[3]);
        fita([P(u-.22,v-.34,.18),P(u-.17,v-.22,.35*h+.02),P(u-.05,v-.11,.73*h)],.021,brasa[k%4]);
        if(k%3!==0)cristal(chao(u-.23,v-.55),.24+.25*a(n+k+73),.12,enxofre,k);
      }
    }
  }
  for(let j=0;j<164&&jazidas.length<24;j++){
    const n=161140+j*23,x=1+26*a(n),y=1+16*a(n+1);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,.50)===undefined||jazidas.some(([X,Y])=>Math.hypot(x-X,y-Y)<1.81))continue;
    const z=baseSolidaJardim(c,x,y);jazidas.push([x,y,z]);
    const t=a(n+2)*tau;
    if(a(n+3)>.53){
      for(let k=0;k<5;k++){
        const X=x+.26*Math.cos(t+k*2.4),Y=y+.25*Math.sin(t+k*2.4);
        if(c.solo(X,Y,.17)===undefined)continue;
        const h=baseSolidaJardim(c,X,Y);
        cristal([X,Y,h-.039],.13+.23*a(n+6+k),.065+.044*a(n+20+k),enxofre,k);
      }
    }else{
      const A=Array.from({length:8},(_,k):P=>{
        const f=k/7-.5,u=f*(.55+.48*a(n+15)),v=(a(n+17+k)-.5)*.19;
        const X=x+u*Math.cos(t)-v*Math.sin(t),Y=y+u*Math.sin(t)+v*Math.cos(t);
        return [X,Y,baseSolidaJardim(c,X,Y)+.014];
      });
      if(A.every(([X,Y])=>c.classe(X,Y)==="terra"&&c.solo(X,Y,.06)!==undefined))fita(A,.018,brasa[j%4]);
    }
  }
  for(const o of c.obstaculos){
    const z=baseSolidaJardim(c,o.x,o.y),r=Math.min(o.r*.81,.52);
    bloco(o.x,o.y,z,r,r*.86,.13,o.i*.76,basalto,true);
    cristal([o.x-r*.21,o.y,z+.06],.29+r*.55,r*.63,vidro,o.i);
    cristal([o.x+r*.31,o.y+r*.22,z+.07],.19+r*.29,r*.36,o.i%3===0?enxofre:vidro,o.i+2);
  }
  return {faces,bases,apoios,jazidas};
}
