import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

const tipos=["portao-soterrado","moinho-rasgado","refugio-do-rescaldo"] as const;
const terra=["#4b4242","#65534c","#8d7866","#a18a72","#77635a","#534a48"];
type P=[number,number,number];
type Tri={p:[P,P,P];cor:string;tipo:"solo"|"pedra"|"pano"|"brasa"};
const TAU=Math.PI*2;

export function vestigiosDoDeserto(c:CampoPartidaWilddraw){
  const a=c.acaso,faces:Tri[]=[],bases:{tipo:typeof tipos[number];x:number;y:number;rx:number;ry:number}[]=[];
  const tri=(p:P,q:P,r:P,cor:string,tipo:Tri["tipo"]="pedra")=>faces.push({p:[p,q,r],cor,tipo});
  function fechar(b:P[],t:P[],cores:string[],tipo:Tri["tipo"]="pedra"){
    for(let j=0;j<b.length;j++){
      const i=(j+1)%b.length,tom=cores[j%cores.length];
      tri(b[j],t[j],b[i],tom,tipo);tri(b[i],t[j],t[i],tom,tipo);
    }
    for(let j=1;j<t.length-1;j++)tri(t[0],t[j],t[j+1],cores.at(-1)!,tipo);
  }
  function pedra(x:number,y:number,w:number,d:number,H:number,n:number,piso?:number){
    const ca=[[-.94,-.74],[-.71,-1],[.75,-.94],[1,-.59],[.93,.71],[.67,.99],[-.71,.92],[-.99,.56]];
    const z=piso??baseSolidaJardim(c,x,y);
    const top=ca.map(([u,v],i):P=>[x+w*u*.96+(a(n+i)-.5)*w*.13,y+d*v*.94,z+H*(.90+.12*a(n+10+i))]);
    const fundo=ca.map(([u,v]):P=>[x+w*u,y+d*v,piso===undefined?baseSolidaJardim(c,x+w*u,y+d*v)-.07:z-.028]);
    fechar(fundo,top,[terra[n%terra.length],terra[(n+2)%terra.length],terra[(n+3)%terra.length]]);
  }
  function haste(p:P,q:P,r:number,tom:string){
    const ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],l=Math.hypot(ux,uz)||1;
    const ax=-uz/l,az=ux/l,by=Math.hypot(ux,uz),norm=Math.hypot(by,uy)||1;
    const bx=-uy*az/norm,bz=uy*ax/norm;
    const anel=([x,y,z]:P):P[]=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,k])=>
      [x+r*(s*ax+k*bx),y+r*k*by/norm,z+r*(s*az+k*bz)]);
    const i=anel(p),j=anel(q);
    // A haste usa faces laterais, sem tampa intermediária.
    for(let k=0;k<4;k++){
      const h=(k+1)%4;tri(i[k],j[k],i[h],tom);tri(i[h],j[k],j[h],tom);
    }
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=68300+i*443,tipo=tipos[(Math.floor(a(68299)*3)+i)%3];
    const rx=tipo==="moinho-rasgado"?2.75:3.35,ry=1.36,locais=[6,10,14,18,22];
    const ordem=Math.floor(a(n)*5);
    let local:{x:number;y:number}|undefined;
    for(const d of [1.47,2.52]){
      const y=(i?18:0)+lado*d;
      const x=locais.slice(ordem).concat(locais.slice(0,ordem)).map(x=>x+(a(n+6)-.5)*.57).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){local={x,y};break;}
    }
    if(!local)continue;
    const {x,y}=local;
    bases.push({tipo,x,y,rx,ry});
    const z=baseSolidaJardim(c,x,y), frente=-lado;
    if(tipo==="portao-soterrado"){
      const vao=1.16+a(n+1)*.28,alt=1.1+a(n+3)*.24;
      for(const s of [-1,1]){
        pedra(x+s*vao,y,.59,.63,.25,n+s);
        for(let k=0;k<6;k++){
          const u=s*vao+(k%2-.5)*.19;
          pedra(x+u,y,.49-k*.020,.51-k*.025,.234,n+k+s*17,z+.18+k*.198);
        }
        for(let k=0;k<=4;k++){
          const u=s*(vao+.54+k*.31),v=(a(n+17+k)-.5)*.72;
          pedra(x+u,y+v,.27,.40,.24+a(n+k+43)*.31,n+k*7+s);
        }
      }
      for(let j=0;j<12;j++){
        const l=j*Math.PI/12+.018,r=(j+1)*Math.PI/12-.017;
        const curva=(t:number,ext:boolean,v:number):P=>[x+Math.cos(t)*(vao+(ext?.33:0)),y+v,
          z+1.17+Math.sin(t)*(alt+(ext?.29:0))];
        fechar([curva(l,false,-.30),curva(r,false,-.30),curva(r,true,-.33),curva(l,true,-.33)],
          [curva(l,false,.31),curva(r,false,.31),curva(r,true,.34),curva(l,true,.34)],
          [terra[(j+1)%6],terra[(j+2)%6],terra[(j+3)%6],terra[(j+4)%6]]);
      }
    }else if(tipo==="moinho-rasgado"){
      const H=1.93+a(n+32)*.26;
      for(let k=0;k<8;k++){
        const base=z+k*.222;
        for(let j=0;j<8;j++){
          if(k<3&&j===2||k===7&&j%3===1)continue;
          const s=(j+.48*(k%2))*TAU/8;
          pedra(x+Math.cos(s)*(.83-.049*k),y+Math.sin(s)*(.70-.046*k),.235,.21,.26,n+j+k*17,k?base:undefined);
        }
      }
      const v=y+frente*.63,hub:P=[x,v,z+H];
      const velas=1.16+a(n+25)*.28, inclina=a(n+28)*.68+.31;
      for(let j=0;j<4;j++){
        const t=inclina+j*Math.PI/2,dx=Math.cos(t),dh=Math.sin(t);
        const l=velas*(j===2?.72:1+.11*a(n+17+j));
        const ponta:P=[x+dx*l,v,z+H+dh*l];
        haste(hub,ponta,.045,"#544337");
        const topo:P=[ponta[0]+dh*.38,v-.05,z+H+dh*l-dx*.38];
        haste(ponta,topo,.026,"#685044");
        const corte:P=[x+dx*l*.62+dh*.35,v+.07,z+H+dh*l*.62-dx*.35];
        const miolo:P=[x+dx*l*.36+dh*.20,v+.10,z+H+dh*l*.36-dx*.20];
        const trama:P=[x+dx*l*.71,v-.036,z+H+dh*l*.71];
        const rasgo:P=[x+dx*l*.80+dh*.12,v+.04,z+H+dh*l*.80-dx*.12];
        tri(trama,ponta,rasgo,j%2?"#ae8568":"#b49876","pano");
        tri(rasgo,ponta,topo,"#c1a382","pano");tri(rasgo,topo,corte,"#998064","pano");
        tri(miolo,rasgo,corte,"#a78968","pano");tri(hub,trama,miolo,"#785c4b","pano");
      }
      pedra(x,y+frente*.71,.19,.15,.20,n+9,z+H-.07);
    }else{
      // Abrigo queimado e braseiros de barro fendidos; a lona só toca nas hastes de apoio.
      for(const s of [-1,1]){
        const u=s*(2.02+.25*a(n+s+13)),v=s*.32;
        pedra(x+u,y+v,.39,.37,.14,n+s);
        const lon=[-1,1].map(k=>{
          const xx=x+u+k*.39,yy=y+v-frente*.53,h=baseSolidaJardim(c,xx,yy);
          const topo:P=[xx+k*.13,yy,h+1.14+a(n+s+k+57)*.31];
          haste([xx,yy,h-.05],topo,.057,"#5f463a");
          return topo;
        });
        const frenteX=x+u+s*.37,frenteY=y+v+frente*.46,h=baseSolidaJardim(c,frenteX,frenteY);
        const terceiro:P=[frenteX,frenteY,h+.67+a(n+s+15)*.23];
        haste([frenteX,frenteY,h-.04],terceiro,.055,"#5f463a");
        for(let k=0;k<5;k++){
          const mistura=(t:number):P=>[lon[0][0]+(lon[1][0]-lon[0][0])*t,
            lon[0][1]+(lon[1][1]-lon[0][1])*t,lon[0][2]+(lon[1][2]-lon[0][2])*t-.065*Math.sin(t*Math.PI)];
          const p=mistura(k/5),q=mistura((k+1)/5);
          const gasto:P=[terceiro[0]+(p[0]-terceiro[0])*(.19+.11*a(n+k+21)),terceiro[1]+(p[1]-terceiro[1])*.26,terceiro[2]+.07*(k%2)];
          const tom=["#af8263","#8d584c","#b09071","#93634f","#987258"][k];
          tri(p,q,gasto,tom,"pano");
          if(k===4)tri(q,terceiro,gasto,tom,"pano");
        }
      }
      for(let k=-1;k<=1;k++){
        const u=k*.73,v=(k%2)*.36,xx=x+u,yy=y+v,z0=baseSolidaJardim(c,xx,yy);
        pedra(xx,yy,.27,.28,.18,n+k+1);
        const aro:P[]=Array.from({length:8},(_,j)=>[xx+.36*Math.cos(j*TAU/8),yy+.36*Math.sin(j*TAU/8),z0+.31+(j%3)*.021]);
        for(let j=0;j<8;j++){
          const p=aro[j],q=aro[(j+1)%8];
          tri(p,q,[xx+(p[0]-xx)*.62,yy+(p[1]-yy)*.62,z0+.10],"#6c483b");
          tri([xx,yy,z0+.218],p,q,j%3===0?"#c7744f":"#443536",j%3===0?"brasa":"pedra");
        }
      }
    }
  }

  // Os colisores existentes mantêm tamanho e posição; mudam apenas as ruínas visíveis.
  for(const o of c.obstaculos){
    const n=72100+o.i*13;
    const raio=o.r<.5?.20:.70;
    const z=baseSolidaJardim(c,o.x,o.y);
    pedra(o.x,o.y,raio,raio,.18,n);
    for(let k=0;k<(o.r<.5?2+o.i%3:8);k++){
      const q=(a(n+k+30)-.5)*raio*.38;
      pedra(o.x+q,o.y-q,raio*(1-k*.052),raio*(.87-k*.04),.228,n+k,z+.13+k*.179);
    }
  }

  const brasas:{x:number;y:number;raio:number}[]=[];
  for(let i=0;i<129&&brasas.length<18;i++){
    const n=70610+i*17,x=1+26*a(n),y=1+16*a(n+1),raio=.34+.31*a(n+5);
    if(c.classe(x,y)!=="terra"||c.solo(x,y,raio+.16)===undefined||
      limiteVisualJardim(c,x,y)<raio+.16||brasas.some(p=>Math.hypot(p.x-x,p.y-y)<2.15))continue;
    brasas.push({x,y,raio});
    const nLados=8, contorno=Array.from({length:nLados},(_,j):P=>{
      const t=j*TAU/nLados+a(n+3)*TAU,r=raio*(.70+a(n+21+j)*.27);
      const X=x+Math.cos(t)*r,Y=y+Math.sin(t)*r*.63;
      return [X,Y,c.altura(X,Y)-.025];
    });
    for(let j=0;j<nLados;j++){
      const p=contorno[j],q=contorno[(j+1)%nLados];
      tri(p,[x,y,c.altura(x,y)+.038],q,j%3?"#44362f":"#59433a","solo");
      if(j%3===0){
        const X=x+(p[0]-x)*.45,Y=y+(p[1]-y)*.45,z=c.altura(X,Y)+.045;
        tri([X-.048,Y,z],[X,Y+.038,z+.029],[X+.054,Y-.013,z],j%2?"#be6343":"#e2844b","brasa");
      }
    }
  }
  return {faces,bases,brasas};
}
