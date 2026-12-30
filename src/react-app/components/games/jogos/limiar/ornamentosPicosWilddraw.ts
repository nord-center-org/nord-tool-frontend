import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;vidro?:boolean};
const tipos=["coroa-de-espigoes","refletores-convergentes","dobra-do-abismo"] as const;
const facetas=["#214362","#547c99","#79bacb","#54768d","#bde2eb","#8490b8","#375975"];
const pedra=["#3d4b64","#65788d","#5b6885","#879baa"];
const TAU=Math.PI*2;

export function esculpirPicosVidro(campo:CampoPartidaWilddraw){
  const a=campo.acaso,faces:Face[]=[], bases:{x:number;y:number;rx:number;ry:number;tipo:typeof tipos[number]}[]=[];
  const tri=(p:P,q:P,r:P,cor:string,vidro=false)=>faces.push({p:[p,q,r],cor,vidro});
  function anel(b:P[],t:P[],tons:string[],vidro=false){
    for(let k=0;k<b.length;k++){
      const l=(k+1)%b.length;
      tri(b[k],t[k],b[l],tons[k%tons.length],vidro);
      tri(t[k],t[l],b[l],tons[(k+(vidro&&k%3===1?1:0))%tons.length],vidro);
    }
  }
  function prisma(x:number,y:number,r:number,d:number,H:number,dx:number,dy:number,n:number){
    const borda=Array.from({length:6},(_,i)=>{
      const t=TAU*i/6+(a(n)-.5)*1.6,f=.84+.29*a(n+10+i);
      return [Math.cos(t)*r*f,Math.sin(t)*d*f] as const;
    });
    const z=baseSolidaJardim(campo,x,y),pel=[...facetas.slice(n%7),...facetas.slice(0,n%7)];
    const base=borda.map(([u,v]):P=>[x+u,y+v,baseSolidaJardim(campo,x+u,y+v)-.075]);
    const raiz=borda.map(([u,v],i):P=>[x+u*.98,y+v*.96,z+H*(.10+.07*a(n+i+30))]);
    const topo=borda.map(([u,v],i):P=>[x+dx*.79+u*.58,y+dy*.79+v*.64,z+H*(.62+.22*a(n+i+40))]);
    anel(base,raiz,pedra);
    anel(raiz,topo,pel,true);
    const ponta:P=[x+dx,y+dy,z+H];
    for(let i=0;i<topo.length;i++){
      const j=(i+1)%topo.length;
      tri(topo[i],ponta,topo[j],pel[(i+2)%7],true);
    }
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=62130+i*331,tipo=tipos[(Math.floor(a(62129)*3)+i)%3];
    const rx=tipo==="refletores-convergentes"?2.85:3.61,ry=1.31;
    let escolhido:{x:number;y:number}|undefined;
    const locais=[6.3,10.4,14,17.9,21.8],j=Math.floor(a(n)*locais.length);
    for(const d of [1.42,2.35]){
      const y=(i?18:0)+lado*d;
      const x=locais.slice(j).concat(locais.slice(0,j)).map(s=>s+(a(n+3)-.5)*.68).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(campo,x+u*rx,y+v*ry)>.24)));
      if(x!==undefined){escolhido={x,y};break;}
    }
    if(!escolhido)continue;
    const {x,y}=escolhido;
    bases.push({x,y,rx,ry,tipo});
    if(tipo==="coroa-de-espigoes"){
      const espelho=a(n+19)<.5?-1:1;
      for(let k=0;k<6;k++){
        const f=(k-2.5)/2.5,u=espelho*f*2.63,v=(a(n+k+47)-.50)*.43;
        const H=.56+(1-Math.abs(f)*.73)*(1.44+.77*a(n+80+k));
        prisma(x+u,y+v,.43+.12*a(n+k+20),.36+.08*a(n+k+74),H,espelho*(.71+.14*f),-.20*lado,n+k*17);
      }
    }else if(tipo==="refletores-convergentes"){
      for(let k=-1;k<=1;k++){
        const u=k*1.55,v=-lado*.33*Math.abs(k);
        prisma(x+u,y+v,.61,.83,1.31+.43*a(n+k+19),-k*.64,lado*.19,n+14+k*13);
        prisma(x+u*.89+.33,y+v-lado*.31,.21,.33,.31+.22*a(n+k+60),-k*.23,lado*.11,n+71+k*13);
      }
    }else{
      // Duas asas de rocha azul, separadas na crista. A curva lembra a Ponte Viva.
      for(const s of [-1,1]){
        const offset=(a(n+4+s)-.5)*.22;
        const aneis:P[][]=[];
        for(let k=0;k<=10;k++){
          const f=k/10,u=s*(2.68-f*1.84),v=offset+lado*.17*Math.sin(f*Math.PI/2);
          const h=baseSolidaJardim(campo,x+u,y+v),H=f*(1.09+.47*a(n+10+s));
          const r=.76-f*.454;
          aneis.push(Array.from({length:6},(_,j)=>{
            const t=j*Math.PI/3,xx=x+u+.31*Math.cos(t)*Math.sqrt(f),yy=y+v+r*Math.sin(t);
            return [xx,yy,k===0?baseSolidaJardim(campo,xx,yy)-.075:h+.20+H+Math.cos(t)*r*.86];
          }));
        }
        for(let k=0;k<10;k++)anel(aneis[k],aneis[k+1],k<3?pedra:facetas,k>=3);
        const final=aneis[10],miolo:P=[x+s*.77,y+offset+lado*.17,final[2][2]+.19];
        for(let j=0;j<6;j++)tri(final[j],miolo,final[(j+1)%6],facetas[(j+2)%7],true);
        prisma(x+s*2.86,y-.31*lado,.36,.35,.50+.43*a(n+s+28),-s*.37,-.13*lado,n+s+56);
      }
    }
  }
  for(const o of campo.obstaculos){
    const n=64215+o.i*23;
    if(o.r>.9){
      prisma(o.x,o.y,.65,.65,1.33,.10,-.12,n);
      prisma(o.x+.43,o.y+.16,.33,.33,.63,.32,.16,n+31);
      prisma(o.x-.44,o.y+.14,.36,.33,.79,-.29,.19,n+47);
    }else{
      const ang=a(n)*TAU;
      prisma(o.x,o.y,.19,.18,.28+.44*a(n+3),.06*Math.cos(ang),.06*Math.sin(ang),n);
    }
  }
  // Escamas de mica rasas como as do Tatu do Prisma, embutidas em fendas transitáveis.
  const grupos:{x:number;y:number}[]=[];
  for(let i=0;i<140&&grupos.length<19;i++){
    const n=65010+i*17,x=1+26*a(n),y=1+16*a(n+1),cl=campo.classe(x,y);
    if(cl!=="terra"&&cl!=="trilha"||campo.solo(x,y,.72)===undefined||
      limiteVisualJardim(campo,x,y)<.81||grupos.some(p=>Math.hypot(p.x-x,p.y-y)<2.2))continue;
    grupos.push({x,y});
    const t=a(n+3)*TAU,c=Math.cos(t),s=Math.sin(t);
    for(let j=0;j<3;j++){
      const u=(j-1)*.26,xx=x+c*u,yy=y+s*u,r=.20+.15*a(n+j+7);
      const contorno=[[-r,-.11],[.67*r,-.10],[r,.02],[r*.37,.15],[-r*.69,.10]].map(([q,w]):P=>{
        const X=xx+c*q-s*w,Y=yy+s*q+c*w;
        return [X,Y,campo.altura(X,Y)-.025];
      });
      const crista:P=[xx,yy,campo.altura(xx,yy)+.035+.012*j];
      for(let k=0;k<contorno.length;k++)tri(contorno[k],crista,contorno[(k+1)%contorno.length],facetas[(k+j+i)%7],true);
    }
  }
  return {faces,bases,grupos};
}
