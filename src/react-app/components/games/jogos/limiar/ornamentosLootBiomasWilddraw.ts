import * as T from "three";
import {ornamentosForjaRegionalWilddraw} from "./ornamentosForjaRegionalWilddraw.ts";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
type P=[number,number,number];
export type OssoLootBiomaWilddraw="torso"|"cabeça"|"capa"|"bracoA"|"bracoB"|"antebracoA"|"antebracoB"|"maoA"|"maoB"|"coxaA"|"coxaB"|"canelaA"|"canelaB"|"peA"|"peB";
type Ornamento={osso:OssoLootBiomaWilddraw;nome:string;geometria:T.BufferGeometry;cor:string};
const V=(p:P)=>new T.Vector3(...p),TAU=Math.PI*2;
function tubo(pts:P[],r:number,n=12,radial=6){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),n,r,radial,false);}
/** Fita de tecido em relevo, ligada ao manto pela mesma superfície e pesos. */
function fita(pts:P[],larg:number,horizontal=false){
 const pos:number[]=[],idx:number[]=[];
 for(let i=0;i<pts.length;i++){const [x,y,z]=pts[i],u=i/(pts.length-1),w=larg*(.42+.58*Math.sin(Math.PI*u)**.65);if(horizontal)pos.push(x,y,z-w,x-.004,y,z,x,y,z+w);else pos.push(x,y-w,z,x-.006,y,z,x,y+w,z);}
 for(let k=0;k<pts.length-1;k++)for(let j=0;j<2;j++){const a=k*3+j,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
/** Pontos sobre a capa existente, orientados para o lado de fora. */
function pontoCapa(s:number,v:number):P{
 const larg=.156+.070*Math.sin(v*Math.PI*.67),ond=(.004+.012*v)*Math.cos(s*13+v*.73);
 return [-.121+.068*Math.abs(s)*(1-v)-.032*v-.032*v*v+ond+.45*s*.012*v-.003,s*larg*(1+.018*Math.sin(v*8+s*7)),-.017*Math.abs(s)-.46*v+.040*Math.abs(s)*v*v+.006*Math.sin(s*9)*v*v];
}
function pontoCapuzMarinho(t:number,k:number):P{
 const f=Math.max(0,Math.cos(t)),phi=.045+(2.34-1.37*f-.045)*k/10,ond=.007*Math.cos(t*7+k*.38)*Math.sin(phi);
 return formaCapuzMarinho([(.165+ond)*Math.cos(t)*Math.sin(phi)-.006,(.170+ond)*Math.sin(t)*Math.sin(phi),.183+(.201+.005*Math.sin(t*4))*Math.cos(phi)]);
}
function formaCapuzMarinho([x,y,z]:P):P{
 const costas=T.MathUtils.smoothstep(-x,.015,.15),alto=T.MathUtils.smoothstep(z,.17,.38);
 return [x-.019*costas*alto,y*(1.015+.045*costas),z+.020*costas*alto+.006*Math.sin(y*27)*alto];
}
/** Silhueta de asa mineral: as placas se apoiam numa capa contínua e serrilhada. */
function formaMantoSal([x,y,z]:P):P{
 const v=T.MathUtils.clamp(-z/.46,0,1),s=y/(.156+.070*Math.sin(v*Math.PI*.67));
 return [x-.018*v*v*(.4+.6*Math.abs(s)),y*(1+.08*v),z-.030*v*v*(.55+.45*Math.cos(s*9*Math.PI))];
}
function pontoMantoSal(s:number,v:number):P{return formaMantoSal(pontoCapa(s,v));}
/** Pena com raque, borda chanfrada e ponta recortada, seguindo a superfície da capa. */
function penaSal(s:number,v:number,l:number,w:number){
 const pts:P[]=[],idx:number[]=[];
 for(let i=0;i<5;i++){
  const t=i/4,ss=s*(.82+.18*t)+.016*Math.sign(s)*Math.sin(t*Math.PI),vv=v+l*t,larg=w*(.25+.75*Math.sin(Math.PI*t)**.65);
  for(const j of [-1,0,1]){const p=pontoMantoSal(ss+j*larg,vv);p[0]-=.005+(j===0?.006*Math.sin(Math.PI*t):0);pts.push(p);}
 }
 for(let k=0;k<4;k++)for(let j=0;j<2;j++){const a=k*3+j,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function pontoCapuzSal(t:number,k:number):P{
 const f=Math.max(0,Math.cos(t)),phi=.045+(2.34-1.37*f-.045)*k/10,ond=.007*Math.cos(t*7+k*.38)*Math.sin(phi);
 return [(.165+ond)*Math.cos(t)*Math.sin(phi)-.006,(.170+ond)*Math.sin(t)*Math.sin(phi),.183+(.201+.005*Math.sin(t*4))*Math.cos(phi)];
}
/** Fragmentos prismáticos curvados sobre o capuz. Não cobrem os olhos. */
function segmentoCoroaSal(t:number,w:number,alto:number){
 const pts:P[]=[],idx:number[]=[],n=5;
 for(let k=0;k<4;k++)for(let i=0;i<=n;i++){
  const u=i/n*2-1,tt=t+u*w,kk=7.8-k*alto*(.52+.48*Math.cos(u*Math.PI*.6));
  const p=pontoCapuzSal(tt,kk),r=.006+.008*Math.sin(Math.PI*k/3);p[0]+=r*Math.cos(tt);p[1]+=r*Math.sin(tt);p[2]+=.006;
  pts.push(p);
 }
 for(let k=0;k<3;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/** A asa mineral não repete a pena de gesso: placas longas convergem para as bordas
 * de um manto mais largo no meio e serrilhado no último terço, sempre presas ao tecido. */
function formaMantoGrifo([x,y,z]:P):P{
 const v=T.MathUtils.clamp(-z/.46,0,1),s=y/(.156+.070*Math.sin(v*Math.PI*.67));
 const largura=1+.20*Math.sin(Math.PI*v)*(.70+.30*Math.abs(s));
 return [x-.009*v-.013*v*v*Math.abs(s),y*largura,z-.025*v*v*(.55+.45*Math.cos(s*5*Math.PI))];
}
function pontoMantoGrifo(s:number,v:number):P{return formaMantoGrifo(pontoCapa(s,v));}
/** Lâmina facetada em seis seções, com nervura prismática e raiz mergulhada no tecido. */
function laminaAsaGrifo(s:number,v:number,l:number,w:number){
 const pts:P[]=[],idx:number[]=[],perfis=[.31,.68,1,.88,.42,.05];
 for(let i=0;i<6;i++){
  const t=i/5,ss=s*(.76+.24*t)+Math.sign(s)*.065*t*t,vv=v+l*t;
  for(const j of [-1,0,1]){const p=pontoMantoGrifo(ss+j*w*perfis[i],vv);
   p[0]-=.002+(j===0?.012*Math.sin(Math.PI*t)**.72:0);pts.push(p);}
 }
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a+1,c=a+3,d=b+3;idx.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function formaCapuzEspigao([x,y,z]:P):P{
 const nuca=T.MathUtils.smoothstep(-x,.018,.15),alto=T.MathUtils.smoothstep(z,.17,.37);
 return [x-.012*nuca*alto,y*(1+.025*nuca),z+.012*nuca*alto+.003*Math.cos(y*42)*nuca];
}
function pontoCapuzEspigao(t:number,k:number):P{return formaCapuzEspigao(pontoCapuzSal(t,k));}
/** Cristal de cinco lados com base fechada e três seções: espigão solidário à nuca. */
function espigaoElmo(p:P,direcao:P,raio:number,altura:number,torcao:number){
 const eixo=V(direcao).normalize(),lat=new T.Vector3(0,1,0).cross(eixo).normalize(),bin=eixo.clone().cross(lat),centro=V(p),n=5,pts:number[]=[],idx:number[]=[];
 for(const [z,r] of [[0,.82],[.24,1],[.67,.64],[1,.04]])for(let j=0;j<n;j++){
  const a=j*TAU/n+torcao+z*.18,q=centro.clone().addScaledVector(eixo,z*altura).addScaledVector(lat,Math.cos(a)*raio*r).addScaledVector(bin,Math.sin(a)*raio*r);pts.push(q.x,q.y,q.z);
 }
 for(let j=1;j<n-1;j++)idx.push(0,j+1,j,3*n,3*n+j,3*n+j+1);
 for(let k=0;k<3;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);const facetas=g.toNonIndexed();g.dispose();facetas.computeVertexNormals();return facetas;
}
/** Placas de alvenaria convexas em relevo. Aresta chanfrada, frente recuada e fundo sólido
 * mantêm a peça aderida à armadura, em vez de uma textura plana ou blocos soltos. */
type PerfilCinza=readonly [number,number][];
function placaCinza(x:number,perfil:PerfilCinza,prof=.014){
 const n=perfil.length,cy=perfil.reduce((a,p)=>a+p[0],0)/n,cz=perfil.reduce((a,p)=>a+p[1],0)/n,pts:number[]=[],idx:number[]=[];
 for(const [xx,esc] of [[x-prof,.90],[x,1],[x+prof*.38,.88]])for(const [y,z] of perfil)pts.push(xx,cy+(y-cy)*esc,cz+(z-cz)*esc);
 for(let j=1;j<n-1;j++)idx.push(0,j+1,j,2*n,2*n+j,2*n+j+1);
 for(let k=0;k<2;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/** Uma aduela com juntas de argamassa. A própria geometria desenha o arco elíptico. */
function aduelaCinza(x:number,y:number,z:number,i:number,n:number,ry:number,rz:number,esp:number,prof:number){
 const gap=.026,A=i*Math.PI/n+gap,B=(i+1)*Math.PI/n-gap;
 const p=(t:number,r:number):[number,number]=>[y+(ry+r)*Math.cos(t),z+(rz+r)*Math.sin(t)];
 return placaCinza(x,[p(A,0),p(A,esp),p(B,esp),p(B,0)],prof);
}
function fundoPortaoCinza(x:number,y:number,z:number,ry:number,rz:number,baixo:number,prof:number){
 const ps:[number,number][]=[[y-ry,z-baixo],[y+ry,z-baixo]];
 for(let i=0;i<=8;i++){const a=i*Math.PI/8;ps.push([y+ry*Math.cos(a),z+rz*Math.sin(a)]);}
 return placaCinza(x,ps,prof);
}
// Relevo de página dobrada, montado em leque sobre a gola do gibão.
function paginaSerpe(t:number){
 const pts:P[]=[],idx:number[]=[],n=5;
 for(let k=0;k<=4;k++)for(let i=0;i<=n;i++){
  const v=k/4,u=i/n*2-1,tt=t+u*.169*(.70+.30*v),r=.077+.094*v;
  const z=.628-.075*v+.040*Math.sin(v*Math.PI)+.012*(1-Math.abs(u))*Math.sin(v*Math.PI);
  pts.push([r*Math.cos(tt),r*1.16*Math.sin(tt),z]);
 }
 for(let k=0;k<4;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Seta talhada em seis copas, com borda ondulada e superfície fechada.
function copaFungica(cx:number,cy:number,z:number,rx:number,ry:number,h:number,onda:number){
 const n=20,pts:number[]=[],idx:number[]=[];
 for(let k=0;k<6;k++)for(let i=0;i<n;i++){
  const a=i*TAU/n,r=[.14,.59,1,.93,.50,.04][k],w=1+.08*Math.cos(a*5+onda);
  pts.push(cx+rx*r*w*Math.cos(a),cy+ry*r*w*Math.sin(a),z+h*[0,-.12,0,.38,.80,1][k]+h*.07*Math.cos(a*5+onda)*r);
 }
 for(let k=0;k<5;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);}
 for(let i=1;i<n-1;i++)idx.push(0,i+1,i,5*n,5*n+i,5*n+i+1);
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Folha nervurada, volume dobrado e base aderente. Orientação definida pelos pontos de apoio.
function folhaBosque(a:P,b:P,w:number,normal:P){
 const A=V(a),B=V(b),dir=B.clone().sub(A).normalize(),n=V(normal).normalize(),lat=dir.clone().cross(n).normalize(),pts:number[]=[],idx:number[]=[];
 for(let i=0;i<6;i++){const t=i/5,c=A.clone().lerp(B,t),larg=w*Math.sin(t*Math.PI)**.72;
  for(const s of [-1,0,1]){const v=c.clone().addScaledVector(lat,s*larg).addScaledVector(n,(s===0?.012:.002)*Math.sin(t*Math.PI));pts.push(v.x,v.y,v.z);}
 }
 for(let k=0;k<5;k++)for(let i=0;i<2;i++){const a=k*3+i,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Valva nervurada, afunilada na charneira e ondulada na borda superior.
function valvaRecife(){
 const pts:number[]=[],idx:number[]=[],n=28;
 for(let k=0;k<7;k++)for(let i=0;i<=n;i++){
  const v=k/6,t=-1.22+2.44*i/n,w=.9+.1*Math.cos(t*14),r=.018+v*.133*w;
  const y=r*Math.sin(t),z=.337+(r*1.12+.017)*Math.cos(t),x=.176+.026*Math.sin(v*Math.PI)+.009*v*Math.cos(t*14);
  pts.push(x,y,z);
 }
 for(let k=0;k<6;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Placas fósseis chanfradas sobre a superfície curva da capa.
function placaFossilCapa(s:number,v:number,w:number,h:number){
 const pts:P[]=[],idx:number[]=[],perfil=[[-.80,-.58],[.52,-.70],[1,-.16],[.82,.57],[-.25,.72],[-.95,.18]];
 const c=pontoCapa(s,v);c[0]-=.022;pts.push(c);
 for(const [u,t] of perfil){const p=pontoCapa(s+w*u,v+h*t);p[0]-=.009;pts.push(p);}
 for(const [u,t] of perfil){const p=pontoCapa(s+w*u*1.04,v+h*t*1.04);p[0]+=.001;pts.push(p);}
 for(let i=0;i<6;i++){const a=1+i,b=1+(i+1)%6,c=a+6,d=b+6;idx.push(0,b,a,a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function formaMantoFenix([x,y,z]:P):P{
 const v=T.MathUtils.clamp(-z/.46,0,1),s=y/(.156+.070*Math.sin(v*Math.PI*.67));
 return [x-.012*v*v*(.3+.7*Math.abs(s)),y*(1+.13*Math.sin(v*Math.PI)),z-.033*v*v*(.4+.6*Math.cos(s*6*Math.PI)**2)];
}
function plumaFenix(s:number,v:number,l:number,w:number,brasa:boolean){
 const pts:P[]=[],idx:number[]=[],inicio=brasa?.65:0,fim=brasa?1:.65;
 for(let i=0;i<6;i++){const t=inicio+(fim-inicio)*i/5,ss=s+Math.sign(s)*.05*t,vv=v+l*t;
  for(const j of [-1,0,1]){const p=formaMantoFenix(pontoCapa(ss+j*w*(.04+.96*Math.sin(Math.PI*t)**.73),vv));p[0]-=.004+(j===0?.011*Math.sin(t*Math.PI):0)+(v<.35?.009:0);pts.push(p);}
 }
 for(let k=0;k<5;k++)for(let i=0;i<2;i++){const a=k*3+i,b=a+1,c=a+3,d=b+3;idx.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function ajustarMalhaLootBiomasWilddraw(eq:EquipamentoVisualWilddraw|undefined,nome:string,g:T.BufferGeometry){
 if(eq?.manto==="manto-fenix-basalto"&&nome==="capa de viagem"){const p=g.getAttribute("position");for(let i=0;i<p.count;i++)p.setXYZ(i,...formaMantoFenix([p.getX(i),p.getY(i),p.getZ(i)]));p.needsUpdate=true;g.computeVertexNormals();}
 if(eq?.manto==="manto-grifo-espigao"&&nome==="capa de viagem"){const p=g.getAttribute("position");for(let i=0;i<p.count;i++)p.setXYZ(i,...formaMantoGrifo([p.getX(i),p.getY(i),p.getZ(i)]));p.needsUpdate=true;g.computeVertexNormals();}
 if(eq?.cabeca==="elmo-cordilheira"&&nome==="capuz de linho"){const p=g.getAttribute("position");for(let i=0;i<p.count;i++)p.setXYZ(i,...formaCapuzEspigao([p.getX(i),p.getY(i),p.getZ(i)]));p.needsUpdate=true;g.computeVertexNormals();}
 if(eq?.manto==="manto-penas-gesso"&&nome==="capa de viagem"){const p=g.getAttribute("position");for(let i=0;i<p.count;i++)p.setXYZ(i,...formaMantoSal([p.getX(i),p.getY(i),p.getZ(i)]));p.needsUpdate=true;g.computeVertexNormals();}
 if(eq?.cabeca==="capuz-naufragio"&&nome==="capuz de linho"){const p=g.getAttribute("position");for(let i=0;i<p.count;i++)p.setXYZ(i,...formaCapuzMarinho([p.getX(i),p.getY(i),p.getZ(i)]));p.needsUpdate=true;g.computeVertexNormals();}
}
/** Placa naval modelada como superfície recurvada, não peça plana colada. */
function placaLastro(z:number,w:number,h:number){
 const p:number[]=[],idx:number[]=[],n=10;for(let k=0;k<4;k++){const v=k/3,yc=1-.20*Math.abs(v-.5)*2;for(let i=0;i<=n;i++){const u=2*i/n-1,y=w*u*yc,zz=z+h*(v-.5)+.008*Math.cos(u*Math.PI);const x=.164-.032*(y/.14)**2+.010*Math.sin(Math.PI*v)*(1-u*u);p.push(x,y,zz);}}
 for(let k=0;k<3;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
/** Chitina de escór e âmbar em relevo, bordas chanfradas e centro convexo. */
function escudoMineral(x:number,y:number,z:number,w:number,h:number,relevo:number){
 const perfil=[[-.47,-.36],[.47,-.36],[.60,.20],[.25,.50],[-.25,.50],[-.60,.20]];
 const pos:number[]=[x+relevo,y,z],idx:number[]=[];
 for(const [u,v] of perfil)pos.push(x+relevo*.28,y+u*w,z+v*h);
 for(const [u,v] of perfil)pos.push(x-.003,y+u*w*1.05,z+v*h*1.05);
 for(let i=0;i<6;i++){const a=1+i,b=1+(i+1)%6,c=a+6,d=b+6;idx.push(0,a,b,a,c,b,b,c,d);}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
/** Anel oval montado sobre a bota, integral ao pé (nunca abaixo da sola). */
function aroPressao(z:number,rx:number,ry:number,cx:number,esp:number){
 const pts:P[]=[];for(let i=0;i<=20;i++){const a=i*TAU/20;pts.push([cx+rx*Math.cos(a),ry*Math.sin(a),z]);}
 return tubo(pts,esp,14,4);
}
/** Cobre martelado e uma ampola de porcelana no centro do gibão. */
function cupulaFornalha(){
 const p:number[]=[.195,0,.420],idx:number[]=[],n=16;for(let k=1;k<=4;k++)for(let i=0;i<n;i++){
  const t=i/n*TAU,r=Math.sin(k*Math.PI/8),y=.054*r*Math.cos(t),z=.420+.064*r*Math.sin(t),x=.195-.037*r*r+.003*r*Math.sin(t*7+k*.9);p.push(x,y,z);
 }
 for(let i=0;i<n;i++)idx.push(0,1+i,1+(i+1)%n);for(let k=0;k<3;k++)for(let i=0;i<n;i++){const a=1+k*n+i,b=1+k*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function colorirLootBiomasWilddraw(eq:EquipamentoVisualWilddraw|undefined,nome:string,tom:T.Color,x:number,y:number,z:number):T.Color{
 if(eq?.manto==="manto-barqueiro"&&nome==="capa de viagem"){
  const fibra=.5+.5*Math.sin(y*108+7*z+1.5*Math.sin(z*47)),mancha=Math.sin(y*37-z*45)*.5+.5;
  return new T.Color("#384635").lerp(new T.Color("#8f9a63"),.22*fibra+.16*mancha);
 }
 if(eq?.manto==="manto-barqueiro"&&nome==="pedra do broche")return new T.Color("#9caf78");
 if(eq?.torso==="gibao-lastro"){if(nome==="placa peitoral"){const p=.5+.5*Math.sin(y*43+z*52+x*31);return new T.Color("#6e795e").lerp(new T.Color("#b09b6d"),.35+.24*p);}if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#b0a47b");}
 if(eq?.cabeca==="capuz-naufragio"&&nome==="capuz de linho"){const tecido=.5+.5*Math.cos(y*56+3*Math.sin(z*24));return new T.Color("#48666d").lerp(new T.Color("#b6c4b9"),.16+.18*tecido);}
 if(eq?.maos==="luvas-escoria"&&["luva esculpida","braceadeira","placa protetora"].some(n=>nome.includes(n)))return new T.Color("#59463a").lerp(new T.Color("#8a7251"),.20+.16*Math.sin(z*42+y*84));
 if(eq?.torso==="gibao-resina"){if(nome==="placa peitoral"){return new T.Color("#754a33").lerp(new T.Color("#c38b46"),.25+.18*Math.cos(z*42+y*52));}if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#b59254");}
 if(eq?.manto==="manto-grifo-espigao"&&nome==="capa de viagem"){const fibra=.5+.5*Math.sin(y*67+z*28);return new T.Color("#29394f").lerp(new T.Color("#6484a0"),.20+.19*fibra);}
 if(eq?.manto==="manto-grifo-espigao"&&nome==="pedra do broche")return new T.Color("#b5dfec");
 if(eq?.cabeca==="elmo-cordilheira"&&nome==="capuz de linho"){const mica=.5+.5*Math.sin(y*56+x*29+z*40);return new T.Color("#2f405d").lerp(new T.Color("#778bb7"),.20+.15*mica);}
 if(eq?.manto==="manto-penas-gesso"&&nome==="capa de viagem"){const veio=.5+.5*Math.sin(z*47+y*11+2*Math.sin(y*21));return new T.Color("#77635f").lerp(new T.Color("#bfa894"),.18+.32*veio);}
 if(eq?.manto==="manto-penas-gesso"&&nome==="pedra do broche")return new T.Color("#d8c3ac");
 if(eq?.cabeca==="capuz-fendas"&&nome==="capuz de linho"){return new T.Color("#7d6b67").lerp(new T.Color("#e0cbbb"),.35+.14*Math.sin(z*71+y*22));}
 if(eq?.pes==="botas-pressao"){if(nome==="bota")return new T.Color("#354b46").lerp(new T.Color("#667069"),.12+.18*Math.sin(x*51+z*72));if(nome==="sola")return new T.Color("#333d38");if(nome==="amarras da bota")return new T.Color("#b69b75");}
 if(eq?.maos==="braceadeiras-torre-caida"&&["luva esculpida","braçadeira","braceadeira","correia de couro","placa protetora"].some(n=>nome.includes(n))){const pó=.5+.5*Math.sin(x*57+y*71+z*42);return new T.Color("#443f39").lerp(new T.Color("#8c7a66"),.23+.22*pó);}
 if(eq?.torso==="gibao-portao-faminto"){if(nome==="placa peitoral"){const pó=.5+.5*Math.sin(x*81+y*29+z*65);return new T.Color("#564b40").lerp(new T.Color("#a18e72"),.22+.22*pó);}if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#998366");}
 if(eq?.torso==="gibao-tres-fornalhas"){if(nome==="placa peitoral"){return new T.Color("#785142").lerp(new T.Color("#c08c5e"),.31+.25*Math.sin(x*94+y*48+z*60)**2);}if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#cca878");}
 if(eq?.manto==="manto-condor-cobre"&&nome==="capa de viagem"){const f=.5+.5*Math.sin(y*65+z*38);return new T.Color("#52493d").lerp(new T.Color("#b8ab91"),.18+.22*f);}
 if(eq?.manto==="manto-condor-cobre"&&nome==="pedra do broche")return new T.Color("#82a394");
 if(eq?.torso==="gibao-cabine-tita"){if(nome==="placa peitoral")return new T.Color("#384a43").lerp(new T.Color("#aa8060"),.23+.20*Math.sin(x*79+y*39+z*68)**2);if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#b29470");}
 if(eq?.cabeca==="capuz-indice-selado"&&nome==="capuz de linho"){const f=.5+.5*Math.sin(y*80+z*37);return new T.Color("#35483b").lerp(new T.Color("#8b8b59"),.24+.18*f);}
 if(eq?.torso==="gibao-paginas-serpe"){if(nome==="placa peitoral")return new T.Color("#4f4934").lerp(new T.Color("#ad9468"),.25+.20*Math.cos(x*43+y*57+z*66));if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#d2bd8b");}
 if(eq?.maos==="luvas-teia-micelio"&&["luva esculpida","braçadeira","placa protetora","correia de couro"].some(n=>nome.includes(n)))return new T.Color("#332b41").lerp(new T.Color("#8b617c"),.22+.20*Math.sin(x*47+y*67+z*43)**2);
 if(eq?.cabeca==="coroa-catedral-fungica"&&nome==="capuz de linho")return new T.Color("#44354d").lerp(new T.Color("#9c789b"),.23+.18*Math.sin(z*59+y*35)**2);
 if(eq?.pes==="botas-garca-galho"){if(nome==="bota")return new T.Color("#405043").lerp(new T.Color("#8c9260"),.18+.22*Math.sin(x*61+z*54)**2);if(nome==="sola")return new T.Color("#444238");if(nome==="amarras da bota")return new T.Color("#b1a873");}
 if(eq?.manto==="manto-raizes-suspensas"&&nome==="capa de viagem")return new T.Color("#2d4939").lerp(new T.Color("#5c7250"),.22+.20*Math.sin(z*39+y*72)**2);
 if(eq?.pernas==="perneiras-pantera-chuva"&&["joelheira","placa da canela"].includes(nome))return new T.Color("#273347").lerp(new T.Color("#8496b0"),.25+.25*Math.cos(x*66+z*42));
 if(eq?.cabeca==="diadema-regente-raios"&&nome==="capuz de linho")return new T.Color("#303b52").lerp(new T.Color("#7188a3"),.19+.23*Math.sin(x*71+y*53+z*42)**2);
 if(eq?.maos==="luvas-corcel-mares"&&["luva esculpida","braçadeira","placa protetora","correia de couro"].includes(nome))return new T.Color("#506e72").lerp(new T.Color("#c4b8b4"),.24+.20*Math.sin(x*65+y*29+z*72)**2);
 if(eq?.torso==="couraca-perola-matriarca"){if(nome==="placa peitoral")return new T.Color("#557a7e").lerp(new T.Color("#d1bba8"),.28+.23*Math.sin(x*44+y*51+z*65)**2);if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#d7bba9");}
 if(eq?.cabeca==="capuz-cisne-camarote"&&nome==="capuz de linho")return new T.Color("#4e395b").lerp(new T.Color("#927ea4"),.18+.16*Math.sin(x*42+y*63+z*54)**2);
 if(eq?.torso==="gibao-triptico-dourado"){if(nome==="placa peitoral")return new T.Color("#5a4667").lerp(new T.Color("#b19fb7"),.21+.21*Math.sin(y*61+z*76)**2);if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#d9bc80");}
 if(eq?.pernas==="perneiras-aqueduto"&&["joelheira","placa da canela"].includes(nome))return new T.Color("#6c7759").lerp(new T.Color("#c9c5a0"),.22+.18*Math.sin(z*59+y*71));
 if(eq?.cabeca==="coroa-galhada-cascata"&&nome==="capuz de linho")return new T.Color("#4c5b3c").lerp(new T.Color("#acb77a"),.18+.21*Math.sin(x*44+y*59+z*83)**2);
 if(eq?.manto==="manto-dorso-estrato"&&nome==="capa de viagem")return new T.Color("#4c3c32").lerp(new T.Color("#887252"),.22+.21*Math.sin(y*98+z*32+2*Math.sin(z*55))**2);
 if(eq?.cabeca==="elmo-colosso-antigo"&&nome==="capuz de linho")return new T.Color("#635345").lerp(new T.Color("#c5b18d"),.23+.18*Math.sin(x*56+y*49+z*78)**2);
 if(eq?.manto==="manto-fenix-basalto"&&nome==="capa de viagem"){const v=T.MathUtils.clamp(-z/.49,0,1),f=.5+.5*Math.sin(y*71+z*63);return new T.Color("#2d262a").lerp(new T.Color("#874638"),.13+.22*f+.13*v);}
 if(eq?.manto==="manto-fenix-basalto"&&nome==="pedra do broche")return new T.Color("#ef8c50");
 if(eq?.torso==="couraca-anciao-cratera"){if(nome==="placa peitoral")return new T.Color("#3e3134").lerp(new T.Color("#966151"),.18+.20*Math.sin(x*84+y*71+z*99)**2);if(nome==="costura peitoral"||nome==="rebite")return new T.Color("#b77a5b");}
 return tom;
}
export function ornamentosLootBiomasWilddraw(eq?:EquipamentoVisualWilddraw):Ornamento[]{
 const out:Ornamento[]=[];const add=(osso:OssoLootBiomaWilddraw,nome:string,geometria:T.BufferGeometry,cor:string)=>out.push({osso,nome,geometria,cor});
 if(eq?.manto==="manto-barqueiro"){
  // Tramas estreitas surgem no ombro e terminam em fibras desfiadas. Nenhuma peça flutua.
  for(const lado of [-1,1])for(let j=0;j<4;j++){
   const pts:P[]=[];const s=lado*(.42+j*.155);for(let i=0;i<=8;i++){const v=.07+.89*i/8;pts.push(pontoCapa(s+.024*Math.sin(v*8+j*2),v));}
   add("capa","trama de junco",fita(pts,.007),j%2?"#6f7e52":"#929969");
  }
  for(const v of [.30,.48,.67]){const pts:P[]=[];for(let i=0;i<=12;i++){const s=-.87+1.74*i/12;pts.push(pontoCapa(s,v+.016*Math.cos(s*11)));}add("capa","trama transversal de junco",fita(pts,.005,true),"#687650");}
  for(let i=0;i<13;i++){
   const s=-.91+1.82*i/12,p=pontoCapa(s,.965),len=.022+(i%4)*.011,pts:P[]=[p,[p[0]-.006,p[1]+.006*Math.sin(i),p[2]-len*.5],[p[0]-.002,p[1]+.011*Math.sin(i),p[2]-len]];
   add("capa","franja de junco",tubo(pts,.0045,4,4),i%3?"#89905e":"#b3ae80");
  }
  // Broche oval com dois nós cruzados em cobre envelhecido.
  add("torso","nó de corda do barqueiro",tubo([[.137,-.109,.60],[.153,-.084,.628],[.145,-.067,.603],[.152,-.091,.577],[.138,-.109,.60]],.0056,10,5),"#b29a68");
 }
 if(eq?.torso==="gibao-lastro"){
  for(const [z,w] of [[.35,.116],[.423,.129],[.496,.102]])add("torso","placa naval recurvada",placaLastro(z,w,.075),"#8f946b");
  for(const lado of [-1,1])for(let i=0;i<3;i++){const z=.343+i*.069,y=lado*(.073+i*.010);add("torso","rebite oxidado",tubo([[.147,y,z-.009],[.159,y,z],[.147,y,z+.009]],.005,3,4),"#648d82");}
  add("torso","haste do brasão de lastro",tubo([[.182,0,.477],[.185,0,.414],[.178,0,.357]],.006,6,5),"#d1bb80");
  add("torso","flancos do brasão de lastro",tubo([[.177,-.042,.385],[.183,-.032,.356],[.183,0,.35],[.183,.032,.356],[.177,.042,.385]],.006,10,5),"#d1bb80");
  const pts:P[]=[];for(let i=0;i<=12;i++){const a=i*TAU/12;pts.push([.181,.014*Math.cos(a),.486+.014*Math.sin(a)]);}add("torso","argola do brasão naval",tubo(pts,.0045,10,4),"#c6b17e");
 }
 if(eq?.cabeca==="capuz-naufragio"){
  const borda:P[]=[];for(let i=-8;i<=8;i++){const p=pontoCapuzMarinho(i*TAU/24,10);borda.push(p);}add("cabeça","cordão naval do capuz",tubo(borda,.006,18,5),"#b5a17b");
  for(const lado of [-1,1]){const pts:P[]=[];for(let i=2;i<=9;i++){const p=pontoCapuzMarinho(lado*2.25,i);p[0]-=.003;pts.push(p);}add("cabeça","costura de vela",tubo(pts,.0036,8,4),"#c8c0a3");}
  const p=pontoCapuzMarinho(-1.42,10);add("cabeça","nó naval",tubo([p,[p[0]+.006,p[1]-.010,p[2]-.018],[p[0]-.006,p[1]-.018,p[2]-.005],p,[p[0]+.003,p[1]-.006,p[2]-.034]],.005,8,4),"#bca97d");
 }
 if(eq?.maos==="luvas-escoria")for(const lado of ["A","B"] as const){
  for(const [i,z] of [.41,.60,.79].entries()){
   add(lado==="A"?"antebracoA":"antebracoB","escama de escória",escudoMineral(.050,0,z,.081,.22,.022),i%2?"#856952":"#9e8058");
   add(lado==="A"?"antebracoA":"antebracoB","nervura de chitin",tubo([[.065,0,z-.062],[.073,0,z],[.065,0,z+.065]],.0035,4,4),"#ddad60");
  }
  for(const y of [-.021,.021])add(lado==="A"?"maoA":"maoB","escama de falange",escudoMineral(.039,y,.008,.038,.074,.013),"#b28b55");
 }
 if(eq?.torso==="gibao-resina"){
  add("torso","âmbar de incrustação",escudoMineral(.160,0,.427,.147,.19,.030),"#bd8440");
  add("torso","fóssil no âmbar",tubo([[.184,0,.361],[.191,0,.426],[.182,0,.493]],.008,7,5),"#795034");
  for(const lado of [-1,1])for(const z of [.389,.421,.453]){
   add("torso","filamento fóssil",tubo([[.187,0,z],[.185,lado*.024,z+.010],[.174,lado*.048,z+.025]],.004,5,4),"#7c5337");
  }
 }
 if(eq?.manto==="manto-penas-gesso"){
  const tintas=["#b8a193","#dbcab5","#c6b4a2","#e7d9c6"];
  for(let fila=0;fila<3;fila++)for(let i=0;i<9;i++){
   const s=-.88+i*.22+(fila%2?.04:0),v=.04+fila*.27,l=.30+.035*Math.abs(s);
   add("capa","pena de gesso",penaSal(s,v,l,.115),tintas[(i+fila)%tintas.length]);
  }
 }
 if(eq?.cabeca==="capuz-fendas"){
  const banda:P[]=[];for(let i=-16;i<=16;i++){const t=i*Math.PI/16,p=pontoCapuzSal(t,8.0);p[0]+=.007*Math.cos(t);p[1]+=.007*Math.sin(t);p[2]+=.004;banda.push(p);}
  add("cabeça","diadema de argila",tubo(banda,.008,27,5),"#a98d7d");
  for(let i=-4;i<=4;i++){const t=i*.32;add("cabeça","escarpa lavrada",segmentoCoroaSal(t,.145,.83+(.4-.08*Math.abs(i))),i%2?"#d8c5b3":"#eaddc9");}
  for(const lado of [-1,1]){const p=pontoCapuzSal(lado*.82,7.9),q=pontoCapuzSal(lado*.87,6.2),r=pontoCapuzSal(lado*.93,6.0);for(const v of [p,q,r]){v[0]+=.009;v[2]+=.008;}add("cabeça","fenda de argila",tubo([p,q,r],.003,6,4),"#8b736f");}
 }
 if(eq?.pes==="botas-pressao")for(const osso of ["peA","peB"] as const){
  add(osso,"anel de vedação inferior",aroPressao(.012,.112,.072,.043,.005),"#8d6e53");
  add(osso,"anel de vedação superior",aroPressao(.062,.078,.058,.010,.006),"#b19368");
  for(const lado of [-1,1]){
   add(osso,"êmbolo de amortecimento",tubo([[.026,lado*.061,.021],[-.005,lado*.063,.047],[-.021,lado*.050,.087]],.010,5,5),"#7a9b8b");
   add(osso,"câmara de amortecimento",tubo([[.026,lado*.066,.021],[.008,lado*.066,.037]],.015,3,5),"#a58462");
  }
 }
 if(eq?.torso==="gibao-tres-fornalhas"){
  add("torso","coração de fornalha",cupulaFornalha(),"#dcad71");
  const flange:P[]=[];for(let i=0;i<=16;i++){const a=i*TAU/16;flange.push([.169,.060*Math.cos(a),.420+.069*Math.sin(a)]);}
  add("torso","flange de caldeira",tubo(flange,.007,12,4),"#537e73");
  for(const [i,y] of [-.072,0,.072].entries()){
   const pts:P[]=[[.171,y*.40,.47],[.183,y*.85,.50],[.165,y,.522],[.155,y*.93,.541]];
   add("torso","conduto de caldeira",tubo(pts,.013,7,5),i===1?"#bd8455":"#9e7458");
   add("torso","gaxeta de caldeira",tubo([[.155,y*.93,.538],[.153,y*.92,.548]],.017,2,5),"#5d8a79");
  }
  for(const lado of [-1,1]){
   add("torso","ranhura de ventilação",tubo([[.171,lado*.083,.360],[.169,lado*.105,.375],[.162,lado*.112,.390]],.004,4,4),"#455650");
   add("torso","ranhura de ventilação",tubo([[.171,lado*.081,.397],[.166,lado*.105,.411],[.159,lado*.111,.427]],.004,4,4),"#455650");
  }
 }
 if(eq?.manto==="manto-grifo-espigao"){
  const tons=["#789bb9","#9cbfd7","#a9d2df","#57769a"];
  for(const lado of [-1,1])for(let fila=0;fila<2;fila++)for(let i=0;i<5;i++){
   const s=lado*(.09+i*.175),v=.04+fila*.37+.022*i,l=.43+.020*i-(fila?.02:0);
   add("capa","lâmina prismática do grifo",laminaAsaGrifo(s,v,l,.135),tons[(i+fila)%tons.length]);
  }
  for(const lado of [-1,1]){
   const pts:P[]=[];for(let i=0;i<=9;i++){const v=.05+.88*i/9,p=pontoMantoGrifo(lado*(.04+.86*v),v);p[0]-=.011;pts.push(p);}
   add("capa","filete mineral da asa",tubo(pts,.0038,10,4),"#c6e6ed");
  }
 }
 if(eq?.cabeca==="elmo-cordilheira"){
  // Base do elmo acompanha a nuca; espigões centrais sobem para trás, os laterais são menores.
  const base:P[]=[];for(let i=0;i<=12;i++){const t=1.57+i*Math.PI/12,p=pontoCapuzEspigao(t,7.6);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);base.push(p);}
  add("cabeça","aro de obsidiana azul",tubo(base,.007,14,5),"#5e7e99");
  for(let i=0;i<5;i++){
   const p=pontoCapuzEspigao(Math.PI,1.8+i*.91);p[0]-=.002;
   add("cabeça","espigão da cordilheira",espigaoElmo(p,[-.37-i*.09,0,.86-i*.065],.017+.003*Math.sin(i),.083+.024*Math.sin(i*.72),i*.23),i%2?"#92b4db":"#b4dbe7");
  }
  // Orla lateral e dois cristais inclinados, legíveis de frente sem cruzar a linha dos olhos.
  for(const lado of [-1,1]){
   const borda:P[]=[];for(let j=0;j<=7;j++){const t=lado*(.88+j*.17),p=pontoCapuzEspigao(t,7.1);p[1]+=lado*.003;p[2]+=.003;borda.push(p);}
   add("cabeça","orla óptica lateral",tubo(borda,.0048,8,4),"#90bdce");
   for(let j=0;j<2;j++){const t=lado*(1.25+j*.24),p=pontoCapuzEspigao(t,5.6-j*.60);add("cabeça","cristal da orla",espigaoElmo(p,[-.42,lado*.31,.72],.014,.046+j*.016,lado*.18+j*.26),j?"#b5dce7":"#809dc2");}
  }
  for(const lado of [-1,1])for(let j=0;j<3;j++){
   const t=Math.PI+lado*(.47+j*.17),p=pontoCapuzEspigao(t,4.1+j*.85);
   add("cabeça","cristal de têmpora posterior",espigaoElmo(p,[-.52,lado*.24,.64],.015,.038+j*.007,lado*.4+j*.23),j%2?"#8299cb":"#7da6c7");
  }
 }
 if(eq?.maos==="braceadeiras-torre-caida")for(const osso of ["antebracoA","antebracoB"] as const){
  const cinzas=["#b5a48c","#91816e","#a99a86"];
  // A janela-escudo foi reduzida a braçadeira alongada e presa ao antebraço; sem colisão com corda ou mão.
  add(osso,"janela basáltica da guarda",fundoPortaoCinza(.047,0,.61,.036,.130,.19,.012),"#55504b");
  for(let i=0;i<7;i++)add(osso,"aduela da janela",aduelaCinza(.065,0,.61,i,7,.024,.104,.013,.010),cinzas[i%3]);
  for(const lado of [-1,1])for(let i=0;i<3;i++){
   const zz=.43+i*.062,y=lado*.030;
   add(osso,"pilastra de arenito",placaCinza(.064,[[y-.007,zz],[y+.007,zz],[y+.008,zz+.055],[y-.007,zz+.055]],.009),cinzas[(i+1)%3]);
  }
  add(osso,"soleira corrida",placaCinza(.063,[[-.041,.419],[.041,.419],[.038,.446],[-.038,.446]],.010),"#bbaa93");
  add(osso,"travessa da janela",tubo([[.052,-.024,.523],[.066,0,.523],[.052,.024,.523]],.005,4,4),"#9c8d77");
  // A alvenaria também abraça os flancos do punho, que aparecem no ataque e na caminhada.
  for(const lado of [-1,1])for(let i=0;i<3;i++){
   const z=.48+i*.117,r=.061-i*.006,g=placaCinza(r,[[-.023,z-.036],[.021,z-.036],[.020,z+.041],[-.021,z+.041]],.009);
   g.rotateZ(lado*Math.PI/2);
   add(osso,"placa lateral da guarda",g,cinzas[(i+2)%3]);
  }

 }
 if(eq?.torso==="gibao-portao-faminto"){
  add("torso","alcova de basalto",fundoPortaoCinza(.172,0,.414,.096,.089,.077,.017),"#363b39");
  const tintas=["#a79475","#c2ad8c","#8e7a63","#b5a183"];
  for(let i=0;i<9;i++)add("torso","aduela do portão",aduelaCinza(.187,0,.414,i,9,.075,.061,.026,.015),tintas[i%4]);
  for(const lado of [-1,1])for(let i=0;i<2;i++){
    const z=.334+i*.040,y=lado*.087;
    add("torso","pilar do portão",placaCinza(.185,[[y-.015,z],[y+.015,z],[y+.014,z+.035],[y-.014,z+.035]],.016),tintas[1+i]);
  }
  // Sete dentes são talhes de pedra, não objetos soltos: convergem da arquivolta em direção à abertura.
  for(let i=-3;i<=3;i++){
    const y=i*.019,alto=.414+.058*Math.sqrt(1-(y/.075)**2),baixo=alto-(.035+.017*(1-Math.abs(i)/3));
    add("torso","dente de arenito",placaCinza(.197,[[y-.008,alto+.006],[y+.008,alto+.006],[y+.005,baixo+.014],[y,baixo],[y-.006,baixo+.017]],.012),i%2?"#d5c5a6":"#bda98c");
  }
  add("torso","grade inferior do portão",tubo([[.174,-.075,.349],[.19,-.040,.36],[.194,0,.35],[.19,.040,.36],[.174,.075,.349]],.006,10,5),"#ac9578");
 }
 if(eq?.manto==="manto-condor-cobre"){
  for(const lado of [-1,1])for(let i=0;i<7;i++){
   const s=lado*(.12+i*.12),v=.27-.014*i,pts:P[]=[];
   for(let k=0;k<7;k++){const t=k/6,c=s+lado*.045*t,p=pontoCapa(c,v+(.60+.016*i)*t);p[0]-=.009;pts.push(p);}
   add("capa","pena de cobre escurecido",fita(pts,.013+.002*i),i%2?"#8d654f":"#b18a66");
   add("capa","raque de cobre",tubo(pts.map(p=>[p[0]-.004,p[1],p[2]]),.0026,6,4),"#587268");
  }
  for(let i=0;i<13;i++){
   const s=-.94+1.88*i/12,p=pontoCapa(s,.08),q=pontoCapa(s,.18);p[0]-=.007;q[0]-=.012;
   add("capa","colar de lã do condor",tubo([p,[p[0]-.011,(p[1]+q[1])/2,(p[2]+q[2])/2],q],.0105,4,4),i%2?"#cabfa6":"#b2a68d");
  }
 }
 if(eq?.torso==="gibao-cabine-tita"){
  add("torso","cabina funda",placaCinza(.171,[[-.084,.354],[.084,.354],[.090,.489],[.058,.516],[-.058,.516],[-.090,.489]],.017),"#354440");
  add("torso","armação da cabine",tubo([[.184,-.080,.355],[.191,-.086,.487],[.191,-.058,.511],[.191,.058,.511],[.191,.086,.487],[.184,.080,.355],[.184,-.080,.355]],.009,14,5),"#b49574");
  for(let i=-2;i<=2;i++){const y=i*.028;add("torso","barra da gaiola",tubo([[.184,y,.36],[.198,y,.427],[.190,y,.50]],.006,6,5),"#c7a176");}
  for(const z of [.388,.466])add("torso","travessa da gaiola",tubo([[.186,-.08,z],[.204,0,z],[.186,.08,z]],.006,8,4),"#7c9c87");
  for(const lado of [-1,1]){
   const y=lado*.097;
   add("torso","guia de contrapeso",tubo([[.148,y,.346],[.151,y,.531],[.101,y,.572],[-.093,y,.571],[-.116,y,.473]],.006,10,4),"#97795f");
   const g=placaCinza(.113,[[y-.027,.415],[y+.027,.415],[y+.023,.524],[y-.023,.524]],.016);g.rotateZ(Math.PI);add("torso","contrapeso do titã",g,"#8d7663");
   add("torso","cabo do contrapeso",tubo([[-.113,-y,.527],[-.124,-y,.558],[-.101,-y,.573]],.005,5,4),"#b5aa91");
  }
 }
 if(eq?.cabeca==="capuz-indice-selado"){
  // Rolos de pergaminho na têmpora, nunca na linha dos olhos.
  for(const lado of [-1,1]){
   const borda:P[]=[];for(let j=0;j<=11;j++){const t=lado*(.82+j*.155),p=pontoCapuzSal(t,8.1);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);borda.push(p);}
   add("cabeça","borda de pergaminho",tubo(borda,.007,11,5),"#cdbb91");
   for(let linha=0;linha<4;linha++)for(let j=0;j<4;j++){
    const k=4.55+linha*.69,t=lado*(1.32+j*.23),p=pontoCapuzSal(t,k),q=pontoCapuzSal(t+lado*.082,k);
    for(const v of [p,q]){v[0]+=.004*Math.cos(t);v[1]+=.004*Math.sin(t);}
    add("cabeça","escrita tátil em relevo",tubo([p,q],.0028,2,4),linha%2?"#a99c72":"#d5c495");
   }
   const p=pontoCapuzSal(lado*1.64,7.4),g=new T.SphereGeometry(.013,10,6);g.scale(.65,1.0,1.0);g.translate(p[0],p[1]+lado*.004,p[2]);add("cabeça","lacre de cera",g,"#984c40");
  }
 }
 if(eq?.torso==="gibao-paginas-serpe"){
  for(let i=0;i<18;i++){const t=i*TAU/18;add("torso","página dobrada da serpe",paginaSerpe(t),i%3===0?"#bca474":i%3===1?"#e4cf9c":"#d2bf8f");}
  for(let i=0;i<18;i++){const t=i*TAU/18,pts:P[]=[];for(let k=0;k<=4;k++){const v=k/4,r=.077+.094*v;pts.push([r*Math.cos(t)+.003*Math.cos(t),r*1.16*Math.sin(t)+.003*Math.sin(t),.632-.075*v+.040*Math.sin(v*Math.PI)+.012*Math.sin(v*Math.PI)]);}add("torso","vinco encadernado",tubo(pts,.0025,5,4),"#958063");}
  add("torso","lombada curva",placaCinza(.170,[[-.085,.335],[.085,.335],[.101,.382],[.086,.464],[.047,.477],[-.047,.477],[-.086,.464],[-.101,.382]],.013),"#83694e");
  for(let i=0;i<4;i++){const z=.355+i*.035;add("torso","filete da lombada",tubo([[.166,-.08,z],[.191,-.045,z+.009],[.198,0,z-.003],[.191,.045,z+.009],[.166,.08,z]],.006,10,4),i%2?"#cab789":"#aa9272");}
  const pts:P[]=[];for(let i=0;i<=18;i++){const t=i*TAU/18,r=.020+.006*Math.sin(t*3);pts.push([.200,r*Math.cos(t),.418+r*Math.sin(t)]);}add("torso","selo do arquivo",tubo(pts,.0035,15,4),"#934c40");
 }
 if(eq?.maos==="luvas-teia-micelio")for(const osso of ["antebracoA","antebracoB"] as const){
  add(osso,"carapaça da viúva",escudoMineral(.049,0,.61,.091,.33,.023),"#674b72");
  for(const lado of [-1,1])for(let i=0;i<4;i++){
   const t=i/3,z=.46+t*.295;add(osso,"raio de micélio",tubo([[.071,0,.61],[.074,lado*.022,(z+.61)/2],[.052,lado*.042,z]],.0032,5,4),"#e0bbd0");
  }
  for(const [i,w] of [.014,.027,.039].entries()){const pts:P[]=[];for(let j=0;j<=12;j++){const a=j*TAU/12;pts.push([.076-w*.52,w*Math.cos(a),.61+(w/.039)*.12*Math.sin(a)]);}add(osso,"rede concêntrica",tubo(pts,.0028,10,4),i%2?"#c894be":"#e2c2cf");}
  for(const lado of [-1,1])for(let i=0;i<3;i++){const g=escudoMineral(.054,0,.49+.11*i,.046,.10,.008);g.rotateZ(lado*Math.PI/2);add(osso,"placa lateral de micélio",g,i%2?"#836184":"#574362");}
 }
 if(eq?.cabeca==="coroa-catedral-fungica"){
  // A copa principal sela o capuz; as seis copas secundárias enraízam-se na sua superfície.
  add("cabeça","chapéu da colônia",copaFungica(-.017,0,.292,.196,.185,.104,.9),"#9a657f");
  for(let i=0;i<24;i++){const a=i*TAU/24;add("cabeça","lamela da catedral",tubo([[-.017+.088*Math.cos(a),.082*Math.sin(a),.302],[-.017+.150*Math.cos(a),.144*Math.sin(a),.286],[-.017+.189*Math.cos(a),.178*Math.sin(a),.296]],.0038,4,4),"#e0bdd1");}
  for(let i=0;i<6;i++){const a=1.02+i*4.25/5,r=.083+(i%2)*.02,x=-.017+r*Math.cos(a),y=r*Math.sin(a),z=.386+.009*(i%2);
   add("cabeça","pé de copa",tubo([[x,y,z-.031],[x-.006,y,z+.032]],.011,3,5),"#bc9dae");
   add("cabeça","copa satélite",copaFungica(x-.006,y,z+.032,.052+.005*(i%2),.045,.036,a),i%2?"#b983a4":"#cf9ab9");
  }
 }
 if(eq?.pes==="botas-garca-galho")for(const osso of ["peA","peB"] as const){
  for(const lado of [-1,1])for(let i=0;i<3;i++){
   const x=.115-i*.044,z=.002+i*.019,a:P=[x-.009,lado*.052,z+.028],b:P=[x+.037,lado*.067,z-.008];
   add(osso,"pena de folha da garça",folhaBosque(a,b,.025,[.25,lado*.92,.25]),i%2?"#8ea77a":"#58795c");
   add(osso,"nervura da garça",tubo([a,[(a[0]+b[0])/2,lado*.069,(a[2]+b[2])/2+.005],b],.003,4,4),"#b2bd8a");
  }
  for(let i=-1;i<=1;i++){const y=i*.023;add(osso,"talão de galho",tubo([[.083,y,.026],[.135,y,.010],[.163,y*1.22,-.027]],.008,5,5),"#796b48");}
  add(osso,"amarração lenhosa",aroPressao(.058,.08,.062,.012,.006),"#95865a");
 }
 if(eq?.manto==="manto-raizes-suspensas"){
  // Raízes ramificadas nascem de ombreiras, desdobram-se em toda a capa contínua.
  for(const lado of [-1,1])for(let i=0;i<4;i++){
   const s=lado*(.10+i*.22),pts:P[]=[];for(let k=0;k<=9;k++){const v=.025+.91*k/9,p=pontoCapa(s+.065*Math.sin(v*7+i),v);p[0]-=.011;pts.push(p);}
   add("capa","raiz suspensa da anciã",tubo(pts,.0085-i*.001,10,5),i%2?"#897253":"#6e6148");
   for(let k=0;k<3;k++){const v=.16+k*.25+.063*Math.sin(i*2.7+k),a=pontoCapa(s+.065*Math.sin(v*7+i),v),b=pontoCapa(s+lado*(.06+.09*Math.sin(i+k*2.1))+.049*Math.sin(v*8+i),v+.13+.045*Math.cos(i+k));a[0]-=.015;b[0]-=.012;
    add("capa","folha pendente enraizada",folhaBosque(a,b,.017+.009*(.5+.5*Math.sin(i*3+k)),[-1,0,0]),(k+i)%2?"#a2b689":"#71936c");
   }
  }
  for(const lado of [-1,1]){const pts:P[]=[];for(let i=0;i<=9;i++){const p=pontoCapa(lado*i*.105,.055+.012*Math.sin(i));p[0]-=.012;pts.push(p);}add("capa","travessa de casca viva",tubo(pts,.016,10,5),"#9c8960");}
 }
 if(eq?.pernas==="perneiras-pantera-chuva")for(const osso of ["canelaA","canelaB"] as const){
  add(osso,"joelheira da pantera",escudoMineral(.049,0,.09,.095,.21,.020),"#51627a");
  for(let i=0;i<3;i++){
   const z=.32+i*.18,larg=.041-i*.004;
   add(osso,"placa de chuva chanfrada",placaCinza(.069,[[-larg,z-.068],[0,z-.085],[larg,z-.068],[larg*.83,z+.068],[0,z+.09],[-larg*.83,z+.068]],.014),i%2?"#586e88":"#35495f");
   for(const lado of [-1,1])add(osso,"calha de chuva",tubo([[.065,lado*larg,z+.036],[.079,lado*.018,z],[.077,0,z-.045]],.0038,4,4),"#91a9bb");
  }
  for(const lado of [-1,1]){
   const g=placaCinza(.064,[[-.025,.32],[.025,.32],[.021,.75],[-.021,.75]],.010);g.rotateZ(lado*Math.PI/2);add(osso,"calha lateral da pantera",g,"#354a61"); for(let i=0;i<3;i++){const z=.39+i*.13,r=tubo([[.067,-.020,z+.024],[.077,0,z-.010],[.067,.020,z+.024]],.0035,5,4);r.rotateZ(lado*Math.PI/2);add(osso,"vinco lateral da chuva",r,"#7791a8");}
  }
 }
 if(eq?.cabeca==="diadema-regente-raios"){
  const aros:P[]=[];for(let i=0;i<=24;i++){const t=i*TAU/24;aros.push([-.006+.119*Math.cos(t),.125*Math.sin(t),.325]);}add("cabeça","cinturão da bastilha",tubo(aros,.012,20,5),"#647588");
  for(let i=0;i<10;i++){const t=i*TAU/10,g=placaCinza(.123,[[-.026,.311],[.026,.311],[.024,.365],[-.024,.365]],.018);g.rotateZ(t);g.translate(-.006,0,0);add("cabeça","ameia da coroa",g,i%2?"#8799af":"#a2b0bf");}
  for(let i=0;i<3;i++){const t=(i+.5)*TAU/3,pts:P[]=[];for(let k=0;k<=5;k++){const v=k/5,r=.122-.096*v;pts.push([-.006+r*Math.cos(t),r*Math.sin(t),.343+.089*v+.013*Math.sin(v*Math.PI)]);}add("cabeça","braço do para-raios",tubo(pts,.0085,8,5),"#b8a277");}
  const g=new T.OctahedronGeometry(1);g.scale(.029,.029,.040);g.translate(-.006,0,.434);add("cabeça","cristal preso nos três braços",g,"#aacfe7");
 }
 if(eq?.maos==="luvas-corcel-mares")for(const osso of ["antebracoA","antebracoB"] as const){
  for(let i=0;i<4;i++){const z=.42+i*.095;add(osso,"costela de nácar",escudoMineral(.050,0,z,.083-i*.006,.11,.021),i%2?"#cfbdbe":"#91b4b4");}
  for(const lado of [-1,1]){
   const g=placaCinza(.055,[[-.025,.42],[.025,.42],[.022,.82],[-.022,.82]],.010);g.rotateZ(lado*Math.PI/2);add(osso,"faixa de nácar",g,"#91b7bc");
   const pts:P[]=[];for(let i=0;i<=25;i++){const t=i/25,a=t*TAU*1.5,r=.032*(1-.79*t);pts.push([.069,r*Math.cos(a),.625+r*2.7*Math.sin(a)]);}const h=tubo(pts,.0048,18,4);h.rotateZ(lado*Math.PI/2);add(osso,"espiral do corcel",h,"#e3c8c4");
  }
 }
 if(eq?.torso==="couraca-perola-matriarca"){
  add("torso","valva nacarada",valvaRecife(),"#d5c2be");
  for(let i=0;i<11;i++){const t=-1.15+i*.23,pts:P[]=[];for(let k=0;k<=7;k++){const v=k/7,r=.018+v*.133*(.9+.1*Math.cos(t*14));pts.push([.181+.026*Math.sin(v*Math.PI)+.009*v*Math.cos(t*14),r*Math.sin(t),.337+(r*1.12+.017)*Math.cos(t)]);}add("torso","nervura da valva",tubo(pts,.0045,8,4),i%2?"#f0dbd0":"#94babc");}
  const g=new T.SphereGeometry(.032,14,10);g.scale(.77,1,1);g.translate(.201,0,.419);add("torso","pérola central engastada",g,"#f5e2d1");
  for(const lado of [-1,1]){
   add("torso","coral de engaste",tubo([[.167,lado*.063,.354],[.184,lado*.049,.393],[.206,lado*.028,.416]],.008,7,5),"#c58788");
   for(let j=0;j<3;j++){const z=.365+j*.028,y=lado*(.055-j*.010);add("torso","ramo de coral",tubo([[.180,y,z],[.187,y+lado*.020,z+.016],[.178,y+lado*.027,z+.024]],.0046,5,4),"#d39f9b");}
  }
 }
 if(eq?.cabeca==="capuz-cisne-camarote"){
  for(const lado of [-1,1]){
   for(let i=0;i<5;i++){const t=lado*(1.28+i*.30),pts:P[]=[],idx:number[]=[];for(let k=0;k<=6;k++){const v=k/6,tt=t+lado*.25*v,w=.13*Math.sin(v*Math.PI)**.7;for(const u of [-1,0,1]){const a=tt+u*w,p=pontoCapuzSal(a,6.7-3.8*v),r=.008+(u===0?.009:0)*Math.sin(v*Math.PI);p[0]+=r*Math.cos(a);p[1]+=r*Math.sin(a);pts.push(p);}}for(let k=0;k<6;k++)for(let j=0;j<2;j++){const a=k*3+j,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();add("cabeça","pluma de prata do cisne",g,i%2?"#b7b7c8":"#d9d5da");}
   const pts:P[]=[];for(let k=0;k<=10;k++){const t=lado*(.08+k*.184),p=pontoCapuzSal(t,6.7);p[0]+=.008*Math.cos(t);p[1]+=.008*Math.sin(t);pts.push(p);}add("cabeça","filete do camarote",tubo(pts,.0048,12,4),"#c9ad79");
  }
  for(let i=-2;i<=2;i++){const t=i*.29,p=pontoCapuzSal(t,6.8),g=new T.OctahedronGeometry(1);g.scale(.009,.009,.014);g.translate(p[0]+.007*Math.cos(t),p[1]+.007*Math.sin(t),p[2]+.006);add("cabeça","joia de azougue",g,i%2?"#a7bed0":"#c2a7d6");}
 }
 if(eq?.torso==="gibao-triptico-dourado"){
  // Cada painel tem moldura própria, juntas reais e reflexo facetado fixo (sem câmera adicional).
  for(const [i,y] of [-.067,0,.067].entries()){
   const x=i===1?.184:.164,w=i===1?.039:.028,z=i===1?.425:.415,h=i===1?.091:.074;
   const perfil:[number,number][]=[[y-w,z-h],[y+w,z-h],[y+w,z+h*.48],[y+w*.46,z+h],[y-w*.46,z+h],[y-w,z+h*.48]];
   add("torso","painel de azougue",placaCinza(x,perfil,.013),i===1?"#aba9be":"#817b9a");
   add("torso","moldura de trumeau",tubo([...perfil.map(([yy,zz])=>[x+.011,yy,zz] as P),[x+.011,perfil[0][0],perfil[0][1]]],.006,13,5),"#c5a66a");
   for(const lado of [-1,1])add("torso","entalhe dourado",tubo([[x+.015,y+lado*w*.65,z-h*.80],[x+.020,y+lado*w*.92,z-h*.47],[x+.014,y+lado*w*.63,z-h*.33]],.0037,5,4),"#f0d7a0");
  }
  add("torso","medalhão máscara de baile",escudoMineral(.205,0,.426,.047,.06,.016),"#e0ca99");
  for(const lado of [-1,1])add("torso","fenda da máscara",tubo([[.222,lado*.006,.438],[.220,lado*.015,.435],[.213,lado*.021,.441]],.0035,4,4),"#52465f");
  add("torso","coroa da máscara",tubo([[.211,-.019,.456],[.218,-.012,.472],[.224,0,.458],[.218,.012,.472],[.211,.019,.456]],.004,8,4),"#e4c98b");
 }
 if(eq?.pernas==="perneiras-aqueduto")for(const osso of ["canelaA","canelaB"] as const){
  for(let i=0;i<3;i++){
   const z=.29+i*.20,r=.043-i*.004;
   add(osso,"pedra do aqueduto",placaCinza(.062,[[-r,z-.08],[r,z-.08],[r,z+.063],[0,z+.083],[-r,z+.063]],.015),i%2?"#a8af88":"#c2c5a0");
   for(let k=0;k<5;k++)add(osso,"aduela de água",aduelaCinza(.077,0,z,k,5,r*.56,.042,.010,.008),i%2?"#77916f":"#899976");
   add(osso,"canal esverdeado",tubo([[.079,0,z-.061],[.083,0,z],[.080,0,z+.036]],.0055,4,4),"#8cc4b8");
  }
  for(const lado of [-1,1]){const g=placaCinza(.058,[[-.023,.28],[.023,.28],[.021,.80],[-.021,.80]],.013);g.rotateZ(lado*Math.PI/2);add(osso,"parede lateral de pedra",g,"#879c73");for(let i=0;i<4;i++){const z=.32+i*.125,h=tubo([[.070,-.019,z],[.073,0,z+.014],[.070,.019,z]],.003,4,4);h.rotateZ(lado*Math.PI/2);add(osso,"junta da alvenaria",h,"#d0d4ad");}}
 }
 if(eq?.cabeca==="coroa-galhada-cascata"){
  for(const lado of [-1,1]){
   const p=pontoCapuzSal(lado*1.45,5.3),a:P=[p[0]-.005,p[1]+lado*.006,p[2]],b:P=[-.041,lado*.155,.347],c:P=[-.060,lado*.178,.392],d:P=[-.092,lado*.196,.432];
   add("cabeça","galhada viva principal",tubo([a,b,c,d],.012,10,6),"#a99d60");
   const galhos:P[][]=[[b,[-.012,lado*.187,.377],[.011,lado*.205,.400]],[c,[-.032,lado*.207,.407],[-.014,lado*.211,.427]],[c,[-.085,lado*.158,.423],[-.112,lado*.149,.440]]];
   for(const [i,pts] of galhos.entries()){add("cabeça","ramo da galhada",tubo(pts,.0075-i*.001,6,5),"#a69e69");
    const f=pts[2],q:P=[f[0]-.028,f[1]+lado*.014,f[2]+.018];add("cabeça","broto da galhada",folhaBosque(f,q,.010,[-.3,lado*.25,.8]),"#9bb97a");}
   add("cabeça","veio de cascata",tubo([[d[0]+.007,d[1],d[2]-.007],[c[0]+.008,c[1],c[2]],[b[0]+.009,b[1],b[2]],[a[0]+.006,a[1],a[2]]],.0038,10,4),"#a9ddd1");
  }
  const g=new T.OctahedronGeometry(1);g.scale(.021,.022,.027);g.translate(.132,0,.324);add("cabeça","gema verde da cascata",g,"#b4d592");
  const pts:P[]=[];for(let i=-8;i<=8;i++){const t=i*.13,p=pontoCapuzSal(t,6.3);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);pts.push(p);}add("cabeça","anel de ramos do cervo",tubo(pts,.005,12,4),"#c4b385");
 }
 if(eq?.manto==="manto-dorso-estrato"){
  for(let i=0;i<5;i++){
   const v=.12+i*.175;add("capa","placa vertebral fossilizada",placaFossilCapa(0,v,.25,.116),i%2?"#c2ad89":"#ded1ac");
   for(const lado of [-1,1]){const s=lado*(.39+.09*Math.sin(i));add("capa","placa lateral de estrato",placaFossilCapa(s,v+.04,.20,.105),i%3?"#bba68b":"#a38d77");
    const pts:P[]=[];for(let k=0;k<=5;k++){const a=s+.19*(k/5*2-1),p=pontoCapa(a,v+.044+.028*Math.sin(k));p[0]-=.023;pts.push(p);}add("capa","veio de osso",tubo(pts,.003,5,4),"#8c7966");}
  }
 }
 if(eq?.cabeca==="elmo-colosso-antigo"){
  // Osso cobre a testa e nuca sem fechar a região dos olhos.
  for(let i=-3;i<=3;i++){const t=i*.38;add("cabeça","escama do crânio",segmentoCoroaSal(t,.18,.90+(.30-.08*Math.abs(i))),i%2?"#c3b28d":"#dccca6");}
  for(const lado of [-1,1]){
   const p=pontoCapuzSal(lado*1.28,8.8);
   // Presa sólida com base grossa na têmpora, afilada e voltada para fora.
   const a:P=[p[0],p[1]+lado*.004,p[2]],b:P=[.084,lado*.174,.14],c:P=[.105,lado*.191,.086],d:P=[.157,lado*.193,.120],e:P=[.172,lado*.169,.179];
   const eixo=new T.CatmullRomCurve3([a,b,c,d,e].map(V)),g=new T.TubeGeometry(eixo,12,.016,6,false),pos=g.getAttribute("position");
   for(let k=0;k<=12;k++){const t=k/12,centro=eixo.getPointAt(t),r=1-.91*t**1.3;for(let j=0;j<=6;j++){const i=k*7+j;pos.setXYZ(i,centro.x+(pos.getX(i)-centro.x)*r,centro.y+(pos.getY(i)-centro.y)*r,centro.z+(pos.getZ(i)-centro.z)*r);}}g.computeVertexNormals();add("cabeça","presa arqueada do colosso",g,"#dbcaa5");
   for(let j=0;j<3;j++){const t=lado*(1.48+j*.29),pts:P[]=[];for(let k=0;k<=5;k++){const v=k/5,p=pontoCapuzSal(t+lado*.05*v,5.1+v*2.6);p[0]+=.006*Math.cos(t);p[1]+=.006*Math.sin(t);pts.push(p);}add("cabeça","sutura fossilizada",tubo(pts,.0039,5,4),"#8f7962");}
  }
 }
 if(eq?.manto==="manto-fenix-basalto"){
  for(const lado of [-1,1])for(let fila=0;fila<2;fila++)for(let i=0;i<5;i++){
   const s=lado*(.09+i*.17),v=.06+fila*.38+.014*i,l=.43+.018*i,w=.13;
   add("capa","pluma de basalto",plumaFenix(s,v,l,w,false),i%2?"#4a383a":"#372f34");
   add("capa","ponta de brasa",plumaFenix(s,v,l,w,true),(i+fila)%3===0?"#ef9a52":(i+fila)%3===1?"#c6663e":"#b64b38");
  }
  for(const lado of [-1,1]){const pts:P[]=[];for(let i=0;i<=8;i++){const v=.06+.88*i/8,p=formaMantoFenix(pontoCapa(lado*(.045+.12*Math.sin(i*1.6)+.62*v),v));p[0]-=.020;pts.push(p);}add("capa","veio ígneo da fênix",tubo(pts,.0035,14,4),"#d17b4a");}
 }
 if(eq?.torso==="couraca-anciao-cratera"){
  // Placas irregulares com bordas chanfradas ao redor de uma cavidade central.
  add("torso","câmara de magma",escudoMineral(.169,0,.418,.102,.114,.015),"#ab5137");
  const centro=new T.SphereGeometry(.028,12,8);centro.scale(.55,1.12,1);centro.translate(.196,0,.42);add("torso","poço de brasa",centro,"#e78a41");
  const tons=["#5e4749","#44363d","#76615f","#51393c"];
  for(let i=0;i<9;i++){
   const t=i*TAU/9,A=t-.29,B=t+.29,inner=.043+(i%2)*.004,outer=.083+.012*Math.sin(i*2.7);
   const pt=(a:number,r:number):[number,number]=>[r*Math.cos(a)*1.15,.418+r*Math.sin(a)];
   add("torso","borda de basalto da caldeira",placaCinza(.186,[pt(A,inner),pt(A,outer),pt(t,outer+.012),pt(B,outer),pt(B,inner)],.019),tons[i%4]);
   const y0=inner*.94*Math.cos(t),z0=.418+inner*.94*Math.sin(t),ym=.067*Math.cos(t+.12),zm=.418+.067*Math.sin(t+.12),y1=outer*Math.cos(t),z1=.418+outer*Math.sin(t);
   add("torso","fissura da caldeira",tubo([[.197,y0,z0],[.202,ym,zm],[.194,y1,z1]],.0038,5,4),i%2?"#e29659":"#d6673e");
  }
  for(const lado of [-1,1]){add("torso","fissura lateral antiga",tubo([[.167,lado*.081,.366],[.173,lado*.096,.393],[.166,lado*.081,.421],[.171,lado*.110,.457],[.164,lado*.087,.486]],.0043,8,4),"#d97b46");}
 }
 out.push(...ornamentosForjaRegionalWilddraw(eq));
 return out;
}
