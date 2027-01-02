import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

type P=[number,number,number];
type Face={p:[P,P,P];cor:string;luz:boolean};
const familias=["costelas-do-golem","ossario-do-abutre","fossil-do-colosso"] as const;
const pedra=["#625246","#827063","#a18a71","#756357"];
const osso=["#ab977b","#d4bb97","#e0c9a7","#b5a088"];
const ferro=["#493a35","#705142","#694d3c"];
const tau=2*Math.PI;

export function vestigiosDasOssadas(c:CampoPartidaWilddraw){
  const faces:Face[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:string}[]=[];
  const apoios:P[]=[],vestigios:P[]=[],a=c.acaso;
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
  for(const [i,lado] of [-1,1].entries()){
    const n=151210+i*563,tipo=familias[(Math.floor(a(151200)*3)+i)%3],rx=3.10,ry=1.22;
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

    if(tipo==="costelas-do-golem"){
      const W=.76+.19*a(n+11),N=6;
      // Each pair grows separately from the buried spine and rises like an open rib cage.
      for(let j=0;j<N;j++){
        const u=(j-(N-1)/2)*.68,H=.97+.27*Math.sin(Math.PI*(j+.7)/N);
        bloco(...P(u,0,.025),.32,.41,.30,0,pedra,true);
        for(const s of [-1,1]){
          const arco=Array.from({length:11},(_,k)=>{
            const t=k*Math.PI*.60/10,w=W*(.88+.12*Math.sin(j));
            return P(u+.29*(k/10)**2+.09*Math.sin(j*3)*k/10,s*(.11+w*Math.sin(t)),.19+H*(1-Math.cos(t))*.88);
          });
          tubo(arco,.123+.034*a(n+13+j),osso,.38);
          tubo([chao(u,s*.36),P(u,s*.53,.25),P(u+.10,s*.65,.48)],.087,osso,.47);
        }
      }
    }else if(tipo==="ossario-do-abutre"){
      // A low stepped ossuary with a capstone, burial slots and a hanging stone amulet.
      bloco(...P(0,0,0),2.42,.95,.27,0,pedra,true);
      for(let j=0;j<3;j++)bloco(...P(0,.30,.25+j*.28),2.15-j*.20,.51,.28,0,pedra);
      for(let j=0;j<5;j++){
        const u=(j-2)*.76;
        bloco(...P(u,-.47,.23),.30,.28,.12,0,osso);
        for(const s of [-1,1])bloco(...P(u+s*.27,-.47,.30),.07,.14,.62,0,pedra);
        tubo([P(u-.29,-.59,.86),P(u,-.62,1.02),P(u+.29,-.59,.86)],.087,osso,.96);
        tubo([P(u-.13,-.58,.46),P(u+.12,-.61,.59),P(u+.19,-.56,.69)],.046,osso,.71);
      }
      bloco(...P(0,.27,1.07),1.90,.58,.17,0,pedra);
      tubo([P(-.34,-.39,1.26),P(0,-.70,.96),P(.34,-.39,1.26)],.021,ferro,.96);
      bloco(...P(0,-.71,.72),.16,.06,.24,.12,osso);
    }else{
      // The fossil skull and its asymmetric tusks sit partially exposed through strata.
      const W=.84+.27*a(n+17),H=1.08+.23*a(n+29);
      bloco(...P(-.32,.12,0),1.52,.77,.25,0,pedra,true);
      bloco(...P(-.38,.13,.16),1.10,.64,.32,.022,osso);
      const anel=(u:number,b:number,z:number,r:number)=>Array.from({length:10},(_,k)=>{
        const t=k*tau/10;
        return P(u,.09+b*Math.cos(t),z+r*Math.sin(t));
      });
      const cranio=[anel(-1.49,.19,.31,.14),anel(-1.16,.54,H*.57,H*.44),
        anel(-.59,.65,H*.59,H*.45),anel(-.16,.44,H*.49,H*.28),
        anel(.43,.43,.37,.21),anel(1.03,.25,.29,.12)];
      cranio.slice(1).forEach((A,j)=>pele(cranio[j],A,osso));
      const t=cranio[cranio.length-1];
      for(let k=0;k<t.length;k++)tri(t[k],P(1.06,.09,.29),t[(k+1)%t.length],osso[k%osso.length]);
      for(const s of [-1,1]){
        const A=Array.from({length:9},(_,k)=>{const t=tau*k/9;return P(-.30+.24*Math.cos(t),.09+s*(.531-.047*Math.cos(t)),.57+.16*Math.sin(t));});
        for(let k=0;k<A.length;k++)tri(A[k],P(-.30,.09+s*.539,.57),A[(k+1)%A.length],ferro[k%ferro.length]);
        tubo([...A,A[0]],.043,osso,.90);
        for(let k=0;k<4;k++){
          const u=.15+k*.18,v=.09+s*(.36-.037*k);
          tubo([P(u,v,.28),P(u+.014,v,.19),P(u+.06,v,.14)],.040,osso,.25);
        }
      }
      bloco(...P(.76,.05,.08),.63,.51,.17,0,pedra,true);
      for(const s of [-1,1]){
        tubo([P(-1.33,s*.38,H*.79),P(-.64,s*.69,H*.81),P(-.04,s*.55,.57)],.095,osso,.76);
        tubo([P(-.57,s*.61,.45),P(.08,s*.50,.40),P(.75,s*.42,.32)],.103,osso,.62);
        tubo(Array.from({length:15},(_,k)=>{const f=k/14;return P(.70+1.62*Math.sin(f*1.30),s*(.31+.49*f),.28+(W+.08*s)*f**1.63);}),.18,osso,.06);
      }
    }
  }
  for(let j=0;j<149&&vestigios.length<25;j++){
    const n=151140+j*19,x=1+26*a(n),y=1+16*a(n+1);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,.49)===undefined||vestigios.some(([X,Y])=>Math.hypot(x-X,y-Y)<1.80))continue;
    const z=baseSolidaJardim(c,x,y),t=a(n+5)*tau,u=Math.cos(t),v=Math.sin(t);
    vestigios.push([x,y,z]);
    for(let k=0;k<2+Math.floor(a(n+6)*3);k++){
      const dx=(k-1)*(.10+.09*a(n+7)),X=x-u*dx,Y=y-v*dx,H=baseSolidaJardim(c,X,Y);
      if(a(n+9+k)>.58)bloco(X,Y,H,.18+.06*a(n+k),.087,.050+k*.021,t+k*.44,pedra,true);
      tubo([[X,Y,H-.027],[X+v*.16,Y-u*.16,H+.082],[X+v*.26,Y-u*.26,baseSolidaJardim(c,X+v*.26,Y-u*.26)-.027]],.037,osso,.62);
    }
  }
  for(const o of c.obstaculos){
    const z=baseSolidaJardim(c,o.x,o.y),r=Math.min(o.r*.80,.54);
    bloco(o.x,o.y,z,r,r*.88,.18,o.i*.76,pedra,true);
    bloco(o.x,o.y,z+.15,r*.85,r*.74,.18,o.i*.76+.14,pedra);
    bloco(o.x,o.y,z+.30,r*.68,r*.57,.13,o.i*.76+.22,osso);
    for(const s of [-1,1]){
      const x=o.x+s*r*.55,y=o.y,H=baseSolidaJardim(c,x,y);
      tubo([[x,y,H-.052],[x,y,z+.31],[o.x+s*r*.28,y,z+.51]],r*.16,osso,.54);
    }
  }
  return {faces,bases,apoios,vestigios};
}
