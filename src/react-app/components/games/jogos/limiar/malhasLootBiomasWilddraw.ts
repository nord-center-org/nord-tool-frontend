import * as T from "three";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";
export type P=[number,number,number];
export type OssoLootBiomaWilddraw="torso"|"cabeça"|"capa"|"bracoA"|"bracoB"|"antebracoA"|"antebracoB"|"maoA"|"maoB"|"coxaA"|"coxaB"|"canelaA"|"canelaB"|"peA"|"peB";
export type Ornamento={osso:OssoLootBiomaWilddraw;nome:string;geometria:T.BufferGeometry;cor:string};
export const V=(p:P)=>new T.Vector3(...p),TAU=Math.PI*2;
export function tubo(pts:P[],r:number,n=12,radial=6){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),n,r,radial,false);}
/** Fita de tecido em relevo, ligada ao manto pela mesma superfície e pesos. */
export function fita(pts:P[],larg:number,horizontal=false){
 const pos:number[]=[],idx:number[]=[];
 for(let i=0;i<pts.length;i++){const [x,y,z]=pts[i],u=i/(pts.length-1),w=larg*(.42+.58*Math.sin(Math.PI*u)**.65);if(horizontal)pos.push(x,y,z-w,x-.004,y,z,x,y,z+w);else pos.push(x,y-w,z,x-.006,y,z,x,y+w,z);}
 for(let k=0;k<pts.length-1;k++)for(let j=0;j<2;j++){const a=k*3+j,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
/** Pontos sobre a capa existente, orientados para o lado de fora. */
export function pontoCapa(s:number,v:number):P{
 const larg=.156+.070*Math.sin(v*Math.PI*.67),ond=(.004+.012*v)*Math.cos(s*13+v*.73);
 return [-.121+.068*Math.abs(s)*(1-v)-.032*v-.032*v*v+ond+.45*s*.012*v-.003,s*larg*(1+.018*Math.sin(v*8+s*7)),-.017*Math.abs(s)-.46*v+.040*Math.abs(s)*v*v+.006*Math.sin(s*9)*v*v];
}
export function pontoCapuzMarinho(t:number,k:number):P{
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
export function penaSal(s:number,v:number,l:number,w:number){
 const pts:P[]=[],idx:number[]=[];
 for(let i=0;i<5;i++){
  const t=i/4,ss=s*(.82+.18*t)+.016*Math.sign(s)*Math.sin(t*Math.PI),vv=v+l*t,larg=w*(.25+.75*Math.sin(Math.PI*t)**.65);
  for(const j of [-1,0,1]){const p=pontoMantoSal(ss+j*larg,vv);p[0]-=.005+(j===0?.006*Math.sin(Math.PI*t):0);pts.push(p);}
 }
 for(let k=0;k<4;k++)for(let j=0;j<2;j++){const a=k*3+j,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function pontoCapuzSal(t:number,k:number):P{
 const f=Math.max(0,Math.cos(t)),phi=.045+(2.34-1.37*f-.045)*k/10,ond=.007*Math.cos(t*7+k*.38)*Math.sin(phi);
 return [(.165+ond)*Math.cos(t)*Math.sin(phi)-.006,(.170+ond)*Math.sin(t)*Math.sin(phi),.183+(.201+.005*Math.sin(t*4))*Math.cos(phi)];
}
/** Fragmentos prismáticos curvados sobre o capuz. Não cobrem os olhos. */
export function segmentoCoroaSal(t:number,w:number,alto:number){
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
export function pontoMantoGrifo(s:number,v:number):P{return formaMantoGrifo(pontoCapa(s,v));}
/** Lâmina facetada em seis seções, com nervura prismática e raiz mergulhada no tecido. */
export function laminaAsaGrifo(s:number,v:number,l:number,w:number){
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
export function pontoCapuzEspigao(t:number,k:number):P{return formaCapuzEspigao(pontoCapuzSal(t,k));}
/** Cristal de cinco lados com base fechada e três seções: espigão solidário à nuca. */
export function espigaoElmo(p:P,direcao:P,raio:number,altura:number,torcao:number){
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
export function placaCinza(x:number,perfil:PerfilCinza,prof=.014){
 const n=perfil.length,cy=perfil.reduce((a,p)=>a+p[0],0)/n,cz=perfil.reduce((a,p)=>a+p[1],0)/n,pts:number[]=[],idx:number[]=[];
 for(const [xx,esc] of [[x-prof,.90],[x,1],[x+prof*.38,.88]])for(const [y,z] of perfil)pts.push(xx,cy+(y-cy)*esc,cz+(z-cz)*esc);
 for(let j=1;j<n-1;j++)idx.push(0,j+1,j,2*n,2*n+j,2*n+j+1);
 for(let k=0;k<2;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
/** Uma aduela com juntas de argamassa. A própria geometria desenha o arco elíptico. */
export function aduelaCinza(x:number,y:number,z:number,i:number,n:number,ry:number,rz:number,esp:number,prof:number){
 const gap=.026,A=i*Math.PI/n+gap,B=(i+1)*Math.PI/n-gap;
 const p=(t:number,r:number):[number,number]=>[y+(ry+r)*Math.cos(t),z+(rz+r)*Math.sin(t)];
 return placaCinza(x,[p(A,0),p(A,esp),p(B,esp),p(B,0)],prof);
}
export function fundoPortaoCinza(x:number,y:number,z:number,ry:number,rz:number,baixo:number,prof:number){
 const ps:[number,number][]=[[y-ry,z-baixo],[y+ry,z-baixo]];
 for(let i=0;i<=8;i++){const a=i*Math.PI/8;ps.push([y+ry*Math.cos(a),z+rz*Math.sin(a)]);}
 return placaCinza(x,ps,prof);
}
// Relevo de página dobrada, montado em leque sobre a gola do gibão.
export function paginaSerpe(t:number){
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
export function copaFungica(cx:number,cy:number,z:number,rx:number,ry:number,h:number,onda:number){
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
export function folhaBosque(a:P,b:P,w:number,normal:P){
 const A=V(a),B=V(b),dir=B.clone().sub(A).normalize(),n=V(normal).normalize(),lat=dir.clone().cross(n).normalize(),pts:number[]=[],idx:number[]=[];
 for(let i=0;i<6;i++){const t=i/5,c=A.clone().lerp(B,t),larg=w*Math.sin(t*Math.PI)**.72;
  for(const s of [-1,0,1]){const v=c.clone().addScaledVector(lat,s*larg).addScaledVector(n,(s===0?.012:.002)*Math.sin(t*Math.PI));pts.push(v.x,v.y,v.z);}
 }
 for(let k=0;k<5;k++)for(let i=0;i<2;i++){const a=k*3+i,b=a+1,c=a+3,d=b+3;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Valva nervurada, afunilada na charneira e ondulada na borda superior.
export function valvaRecife(){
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
export function placaFossilCapa(s:number,v:number,w:number,h:number){
 const pts:P[]=[],idx:number[]=[],perfil=[[-.80,-.58],[.52,-.70],[1,-.16],[.82,.57],[-.25,.72],[-.95,.18]];
 const c=pontoCapa(s,v);c[0]-=.022;pts.push(c);
 for(const [u,t] of perfil){const p=pontoCapa(s+w*u,v+h*t);p[0]-=.009;pts.push(p);}
 for(const [u,t] of perfil){const p=pontoCapa(s+w*u*1.04,v+h*t*1.04);p[0]+=.001;pts.push(p);}
 for(let i=0;i<6;i++){const a=1+i,b=1+(i+1)%6,c=a+6,d=b+6;idx.push(0,b,a,a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts.flat(),3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function formaMantoFenix([x,y,z]:P):P{
 const v=T.MathUtils.clamp(-z/.46,0,1),s=y/(.156+.070*Math.sin(v*Math.PI*.67));
 return [x-.012*v*v*(.3+.7*Math.abs(s)),y*(1+.13*Math.sin(v*Math.PI)),z-.033*v*v*(.4+.6*Math.cos(s*6*Math.PI)**2)];
}
export function plumaFenix(s:number,v:number,l:number,w:number,brasa:boolean){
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
export function placaLastro(z:number,w:number,h:number){
 const p:number[]=[],idx:number[]=[],n=10;for(let k=0;k<4;k++){const v=k/3,yc=1-.20*Math.abs(v-.5)*2;for(let i=0;i<=n;i++){const u=2*i/n-1,y=w*u*yc,zz=z+h*(v-.5)+.008*Math.cos(u*Math.PI);const x=.164-.032*(y/.14)**2+.010*Math.sin(Math.PI*v)*(1-u*u);p.push(x,y,zz);}}
 for(let k=0;k<3;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
/** Chitina de escór e âmbar em relevo, bordas chanfradas e centro convexo. */
export function escudoMineral(x:number,y:number,z:number,w:number,h:number,relevo:number){
 const perfil=[[-.47,-.36],[.47,-.36],[.60,.20],[.25,.50],[-.25,.50],[-.60,.20]];
 const pos:number[]=[x+relevo,y,z],idx:number[]=[];
 for(const [u,v] of perfil)pos.push(x+relevo*.28,y+u*w,z+v*h);
 for(const [u,v] of perfil)pos.push(x-.003,y+u*w*1.05,z+v*h*1.05);
 for(let i=0;i<6;i++){const a=1+i,b=1+(i+1)%6,c=a+6,d=b+6;idx.push(0,a,b,a,c,b,b,c,d);}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
/** Anel oval montado sobre a bota, integral ao pé (nunca abaixo da sola). */
export function aroPressao(z:number,rx:number,ry:number,cx:number,esp:number){
 const pts:P[]=[];for(let i=0;i<=20;i++){const a=i*TAU/20;pts.push([cx+rx*Math.cos(a),ry*Math.sin(a),z]);}
 return tubo(pts,esp,14,4);
}
/** Cobre martelado e uma ampola de porcelana no centro do gibão. */
export function cupulaFornalha(){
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
