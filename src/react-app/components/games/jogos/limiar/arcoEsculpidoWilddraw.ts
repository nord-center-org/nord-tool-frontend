import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {adornosDeAprimoramentoWilddraw} from "./ornamentosAprimoramentosWilddraw.ts";
import type {VisualAprimoramentoWilddraw} from "./catalogoAprimoramentosWilddraw.ts";
import * as T from "three";
import {perfilArcoEquipadoWilddraw,coresArcoEquipadoWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
/** Arco de fantasia em superfície contínua, com relevos e pigmentação esculpidos.
 * Mesmas âncoras visuais do arco anterior; nenhuma propriedade de combate. */
const N=80,L=16,TAU=Math.PI*2;
const gauss=(x:number,c:number,w:number)=>Math.exp(-Math.pow((x-c)/w,2));
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const C=(s:string)=>new T.Color(s);
type P={x:number;y:number;z:number};
export function criarArcoEsculpidoWilddraw(id?:string,up?:VisualAprimoramentoWilddraw){
 const raiz=id==="arco-raiz-antiga",campanario=id==="arco-campanario",grupo=new T.Group(),g=new T.BufferGeometry();
 const pos=new Float32Array((N+1)*L*3),cores=new Float32Array(pos.length),idx:number[]=[];
 // Uma malha, sem junta cilíndrica aparente: o grão segue a curva e os anéis de acabamento
 // alargam a própria seção, não são peças empilhadas.
 for(let k=0;k<=N;k++)for(let j=0;j<L;j++){
  const u=2*k/N-1,f=Math.abs(u),a=j/L*TAU,grip=1-T.MathUtils.smoothstep(f,.12,.20);
  const veios=.5+.5*Math.sin(a*6+u*22+.48*Math.sin(u*31)),linha=.5+.5*Math.cos(a*3-u*17);
  const cor=C(raiz?"#4f432c":campanario?"#4c4235":"#a27245").lerp(C(raiz?"#a39d62":campanario?"#ac9462":"#dec08b"),.24*veios+.18*linha);
  const entalhe=Math.pow(Math.max(0,Math.cos(a*4-u*36)),9)*T.MathUtils.smoothstep(f,.19,.26)*(1-T.MathUtils.smoothstep(f,.75,.94));
  cor.lerp(C(raiz?"#332f21":campanario?"#293e39":"#624327"),entalhe*.65);
  const faixa=gauss(f,.19,.017)+gauss(f,.70,.024)+gauss(f,.91,.030)+(campanario?gauss(f,.46,.12):0);
  cor.lerp(C(raiz?"#748b46":campanario?"#9e8d58":"#bca26a"),clamp(faixa*.92));
  if(raiz){const no=gauss(u,.46,.085)+gauss(u,-.54,.075);cor.lerp(C("#858d50"),clamp(no*.67));}
  cor.lerp(C(raiz?"#342b21":campanario?"#31443c":"#45312a"),grip);
  const costura=Math.pow(Math.max(0,Math.cos(a*2+u*140)),10)*grip;cor.lerp(C(raiz?"#aab074":campanario?"#c5b17b":"#bb9765"),costura*.76);
  // Madeira inicial: veio longitudinal laminado, linho da empunhadura e pátina própria.
  if(id==="arco-freixo"){const fio=.5+.5*Math.cos(a*5+u*9+1.1*Math.sin(u*14)),fibra=.5+.5*Math.cos(a*8-u*16);cor.multiplyScalar((1-grip)*(.86+.23*fio+.07*fibra)+grip*(.82+.22*Math.cos(a*3+u*103)**2));}
  const i=(k*L+j)*3;cores[i]=cor.r;cores[i+1]=cor.g;cores[i+2]=cor.b;
  if(k<N){const p=k*L+j,q=k*L+(j+1)%L;idx.push(p,q,p+L,q,q+L,p+L);}
 }
 g.setAttribute("position",new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute("color",new T.BufferAttribute(cores,3));g.setIndex(idx);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.12,side:T.DoubleSide});grupo.add(new T.Mesh(g,mat));
 // Folhas de metal/espinheiro: volumes finos entalhados que se curvam junto da madeira.
 const adornos:{malha:T.Mesh;f:number;lado:number;desvio:number}[]=[];
 const metal=new T.MeshStandardMaterial({color:raiz?"#9fac6d":campanario?"#b3a16a":"#ddc38a",roughness:raiz?.61:.40,metalness:raiz?.12:.42});
 const verde=new T.MeshStandardMaterial({color:raiz?"#75975a":campanario?"#6f9990":"#4f9c83",roughness:.45,metalness:.15});
 function folha(){
  const p:number[]=[],tris:number[]=[],rings=9;
  for(let i=0;i<=rings;i++){const t=i/rings,h=(Math.sin(Math.PI*t)**.8),z=(t-.5)*.082,x=.012*Math.sin(t*Math.PI)+.004*t; p.push(x,-h*.017,z,x+.008*h,0,z,x,h*.017,z);}
  for(let k=0;k<rings;k++)for(let j=0;j<2;j++){const a=k*3+j,b=a+1,c=a+3,d=b+3;tris.push(a,b,c,b,d,c);}
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(p,3));geo.setIndex(tris);geo.computeVertexNormals();return geo;
 }
 function sino(){const geo=new T.BufferGeometry(),p=new Float32Array([.005,0,.039,.009,-.011,.014,.009,.011,.014,.007,-.016,-.016,.007,.016,-.016,.005,-.023,-.026,.005,.023,-.026,.013,0,-.021]);geo.setAttribute("position",new T.BufferAttribute(p,3));geo.setIndex([0,1,2,1,3,2,2,3,4,3,5,7,3,7,4,4,7,6]);geo.computeVertexNormals();return geo;}
 for(const lado of [-1,1])for(const [f,desvio] of raiz?[[.36,-1],[.54,1],[.76,-1]]:[[.28,1],[.73,1]]){
  const m=new T.Mesh(campanario?sino():folha(),metal);m.material.side=T.DoubleSide;grupo.add(m);adornos.push({malha:m,f,lado,desvio});
 }
 const gotaGeo=new T.IcosahedronGeometry(1,1),gotas=[-1,1].map(lado=>{const m=new T.Mesh(gotaGeo,verde);m.scale.set(.010,.018,.026);grupo.add(m);return {m,lado};});
 const adornosUp:{malha:T.Mesh;f:number;lado:number}[]=[];
 const matUp=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.22,side:T.DoubleSide});
 if(id&&up){
  const colocar=(tipo:"nivel"|"encanto"|"gema",f:number,lado:number,indice=0)=>{
   const gs=adornosDeAprimoramentoWilddraw(up,tipo==="nivel"?.026:tipo==="encanto"?.022:.021,tipo,indice).map(p=>{
    const original=p.geometria,g=original.index?original.toNonIndexed():original;if(g!==original)original.dispose();
    for(const a of Object.keys(g.attributes))if(a!=="position"&&a!=="normal"&&a!=="color")g.deleteAttribute(a);
    if(!g.getAttribute("color")){const pos=g.getAttribute("position"),cor=new T.Color(p.cor),cores=new Float32Array(pos.count*3);for(let i=0;i<pos.count;i++)cores.set([cor.r,cor.g,cor.b],i*3);g.setAttribute("color",new T.BufferAttribute(cores,3));}
    return g;
   });
   if(!gs.length)return;
   const g=mergeGeometries(gs,false);for(const o of gs)o.dispose();if(!g)return;
   const malha=new T.Mesh(g,matUp);malha.name="aprimoramento arco "+tipo;grupo.add(malha);adornosUp.push({malha,f,lado});
  };
  if(up.nivel)colocar("nivel",.34,1);
  if(up.encanto)colocar("encanto",.34,-1);
  for(let i=0;i<up.gemas.length;i++)if(up.gemas[i])colocar("gema",i===2?.84:.61,i===1?-1:1,i);
 }
 let tensaoAtual=0,ultimaMalha=-1;
 function ponta(lado:number):P{const p=perfilArcoEquipadoWilddraw(id,1,lado,tensaoAtual);return {x:p.curva,y:p.lateral,z:p.altura};}
 function atualizar({pegada=0,altura=0,tensao=0,lateral=.07}:{pegada?:number;altura?:number;tensao?:number;lateral?:number}={}){
  tensaoAtual=clamp(Number.isFinite(tensao)?tensao:0);grupo.position.set(pegada,lateral,altura);if(ultimaMalha===tensaoAtual)return;ultimaMalha=tensaoAtual;
  for(let k=0;k<=N;k++){
   const u=2*k/N-1,f=Math.abs(u),lado=u<0?-1:1,p=perfilArcoEquipadoWilddraw(id,f,lado,tensaoAtual);
   const l=perfilArcoEquipadoWilddraw(id,Math.max(0,f-.003),lado,tensaoAtual),r=perfilArcoEquipadoWilddraw(id,Math.min(1,f+.003),lado,tensaoAtual);
   const dx=r.curva-l.curva,dz=r.altura-l.altura,len=Math.hypot(dx,dz)||1,nx=Math.abs(dz)/len,nz=-dx*Math.sign(dz)/len;
   const grip=1-T.MathUtils.smoothstep(f,.12,.20),banda=gauss(f,.19,.018)+gauss(f,.70,.025)+gauss(f,.91,.035);
   const no=raiz?(gauss(u,.46,.085)+gauss(u,-.54,.075))*.010:0;
   const ry=p.raio*(1.11+grip*.14)+banda*.004+no,rx=p.raio*(.72+grip*.13)+banda*.004+no*.75;
   for(let j=0;j<L;j++){const a=j/L*TAU,cap=1-.68*T.MathUtils.smoothstep(f,.955,1),relevo=(raiz?.006:.0026)*Math.cos(a*5+u*20)*Math.sin(f*Math.PI)+(raiz?.004:.0015)*Math.cos(a*9-u*34);
    const x=(rx+relevo)*Math.cos(a)*cap,y=(ry+relevo)*Math.sin(a)*cap,i=(k*L+j)*3;pos[i]=p.curva+x*nx;pos[i+1]=p.lateral+y;pos[i+2]=p.altura+x*nz;}
  }
  g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  for(const d of adornos){const p=perfilArcoEquipadoWilddraw(id,d.f,d.lado,tensaoAtual);d.malha.position.set(p.curva+p.raio*.58,p.lateral+d.desvio*p.raio*.65,p.altura);d.malha.rotation.set(d.desvio*.46,raiz?d.lado*.48:d.lado*.25,d.desvio*.12);}
  for(const d of adornosUp){
   const p=perfilArcoEquipadoWilddraw(id,d.f,d.lado,tensaoAtual),a=perfilArcoEquipadoWilddraw(id,d.f-.006,d.lado,tensaoAtual),b=perfilArcoEquipadoWilddraw(id,d.f+.006,d.lado,tensaoAtual);
   const dx=b.curva-a.curva,dz=b.altura-a.altura,len=Math.hypot(dx,dz)||1,nx=Math.abs(dz)/len,nz=-dx*Math.sign(dz)/len;
   const normal=new T.Vector3(nx,0,nz),raio=p.raio*.72;
   d.malha.position.set(p.curva+nx*raio,p.lateral,p.altura+nz*raio);
   d.malha.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
  }
  for(const {m,lado} of gotas){const p=perfilArcoEquipadoWilddraw(id,.24,lado,tensaoAtual);m.position.set(p.curva+p.raio*.68,p.lateral,p.altura);m.rotation.y=lado*.26;}
 }
 atualizar();
 return {grupo,atualizar,ponta,cores:coresArcoEquipadoWilddraw(id),triangulos:idx.length/3+adornos.reduce((n,a)=>n+(a.malha.geometry.index?.count??0)/3,0)+2*gotaGeo.attributes.position.count/3+adornosUp.reduce((n,a)=>n+a.malha.geometry.getAttribute("position").count/3,0),destruir(){grupo.removeFromParent();g.dispose();mat.dispose();metal.dispose();verde.dispose();gotaGeo.dispose();for(const a of adornos)a.malha.geometry.dispose();matUp.dispose();for(const a of adornosUp)a.malha.geometry.dispose();}};
}
