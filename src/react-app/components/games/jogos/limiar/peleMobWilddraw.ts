// A rig original permanece fora da cena, em Y-up. A pele reúne malhas rígidas em
// poucas chamadas de desenho e conserva todas as articulações e deslocamentos.
import * as T from "three";
type Fonte = T.Mesh<T.BufferGeometry,T.MeshStandardMaterial|T.MeshBasicMaterial>;
type Parte={fonte:Fonte;bone:T.Bone;rest:T.Matrix4;inv:T.Matrix4;offset:number;count:number;pos:T.BufferAttribute;normal:T.BufferAttribute;cor?:T.BufferAttribute;versao:number;versaoNormal:number;tom:string};
type Lote={malha:T.SkinnedMesh;partes:Parte[];pos:T.BufferAttribute;normal:T.BufferAttribute;cor:T.BufferAttribute};
const pos=new T.Vector3(),nor=new T.Vector3(),tmp=new T.Vector3(),normalMatrix=new T.Matrix3(),matrix=new T.Matrix4(),cor=new T.Color();
function padrao(m:T.Material):m is T.MeshStandardMaterial|T.MeshBasicMaterial{return m instanceof T.MeshStandardMaterial||m instanceof T.MeshBasicMaterial;}
function chave(m:T.MeshStandardMaterial|T.MeshBasicMaterial){return m.transparent?"transparente":m instanceof T.MeshBasicMaterial||m.emissive.getHex()!==0?"luz":m.metalness>.32||m.roughness<.48?"polido":"fosco";}
function tom(m:T.MeshStandardMaterial|T.MeshBasicMaterial){return [m.color.r,m.color.g,m.color.b,m.vertexColors,m.opacity,m instanceof T.MeshStandardMaterial?m.emissiveIntensity:1].join("|");}
function geometria(p:Parte,l:Lote){
 normalMatrix.getNormalMatrix(p.rest);
 for(let i=0;i<p.count;i++){pos.fromBufferAttribute(p.pos,i);nor.fromBufferAttribute(p.normal,i);if(p.fonte instanceof T.SkinnedMesh){tmp.copy(pos).add(nor);p.fonte.applyBoneTransform(i,tmp);p.fonte.getVertexPosition(i,pos);nor.copy(tmp).sub(pos).normalize();}pos.applyMatrix4(p.rest);nor.applyMatrix3(normalMatrix).normalize();l.pos.setXYZ(p.offset+i,pos.x,pos.y,pos.z);l.normal.setXYZ(p.offset+i,nor.x,nor.y,nor.z);}
 p.versao=p.pos.version;p.versaoNormal=p.normal.version;l.pos.needsUpdate=l.normal.needsUpdate=true;
}
function colorir(p:Parte,l:Lote){
 const m=p.fonte.material,glow=chave(m)==="luz";
 for(let i=0;i<p.count;i++){
  cor.copy(m.color);
  if(m.vertexColors&&p.cor){cor.r*=p.cor.getX(i);cor.g*=p.cor.getY(i);cor.b*=p.cor.getZ(i);}
  if(glow&&m instanceof T.MeshStandardMaterial){cor.multiplyScalar(.65);cor.r+=m.emissive.r*m.emissiveIntensity*.65;cor.g+=m.emissive.g*m.emissiveIntensity*.65;cor.b+=m.emissive.b*m.emissiveIntensity*.65;}
  if(l.cor.itemSize===4)l.cor.setXYZW(p.offset+i,cor.r,cor.g,cor.b,m.opacity);else l.cor.setXYZ(p.offset+i,cor.r,cor.g,cor.b);
 }
 p.tom=tom(m);l.cor.needsUpdate=true;
}
function visivel(o:T.Object3D){for(let p:T.Object3D|null=o;p;p=p.parent)if(!p.visible)return false;return true;}
export function criarPeleMobWilddraw(origem:T.Group){
 origem.updateMatrixWorld(true);
 const grupos=new Map<string,Fonte[]>();
 origem.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material)&&padrao(o.material)&&o.geometry.getAttribute("position")&&o.geometry.getAttribute("normal")){const k=chave(o.material);const v=grupos.get(k)??[];v.push(o as Fonte);grupos.set(k,v);}});
 const grupo=new T.Group(),lotes:Lote[]=[];
 for(const [k,fontes] of grupos){
  const n=fontes.reduce((n,f)=>n+f.geometry.getAttribute("position").count,0),indices:number[]=[];
  const ps=new T.Float32BufferAttribute(new Float32Array(n*3),3),ns=new T.Float32BufferAttribute(new Float32Array(n*3),3),cs=new T.Float32BufferAttribute(new Float32Array(n*(k==="transparente"?4:3)),k==="transparente"?4:3);
  ps.setUsage(T.DynamicDrawUsage);ns.setUsage(T.DynamicDrawUsage);cs.setUsage(T.DynamicDrawUsage);
  const ix=new Uint16Array(n*4),pesos=new Float32Array(n*4),partes:Parte[]=[];
  let off=0;for(const [i,fonte] of fontes.entries()){
    const pos=fonte.geometry.getAttribute("position") as T.BufferAttribute,normal=fonte.geometry.getAttribute("normal") as T.BufferAttribute,count=pos.count,rest=fonte.matrixWorld.clone();if(Math.abs(rest.determinant())<1e-12)rest.identity();
    const bone=new T.Bone();bone.matrixAutoUpdate=false;
    for(let j=0;j<count;j++){ix[(off+j)*4]=i;pesos[(off+j)*4]=1;}
    const index=fonte.geometry.getIndex();if(index)for(let j=0;j<index.count;j++)indices.push(off+index.getX(j));else for(let j=0;j<count;j++)indices.push(off+j);
    partes.push({fonte,bone,rest,inv:rest.clone().invert(),offset:off,count,pos,normal,cor:fonte.geometry.getAttribute("color") as T.BufferAttribute|undefined,versao:-1,versaoNormal:-1,tom:""});
    off+=count;
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",ps);geo.setAttribute("normal",ns);geo.setAttribute("color",cs);geo.setAttribute("skinIndex",new T.Uint16BufferAttribute(ix,4));geo.setAttribute("skinWeight",new T.Float32BufferAttribute(pesos,4));geo.setIndex(indices);
  const mat=k==="transparente"?new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,roughness:.85}):k==="luz"?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:k==="polido"?.46:.76,metalness:k==="polido"?.33:.08});
  const malha=new T.SkinnedMesh(geo,mat);malha.frustumCulled=false;
  for(const p of partes)malha.add(p.bone);
  malha.bind(new T.Skeleton(partes.map(p=>p.bone),partes.map(()=>new T.Matrix4())),new T.Matrix4());
  grupo.add(malha);const lote={malha,partes,pos:ps,normal:ns,cor:cs};lotes.push(lote);
  for(const p of partes){geometria(p,lote);colorir(p,lote);}
 }
 function atualizar(){
   origem.updateMatrixWorld(true);
   for(const l of lotes)for(const p of l.partes){
     const posTmp=tmp;const pos=p.fonte.geometry.getAttribute("position") as T.BufferAttribute,nor=p.fonte.geometry.getAttribute("normal") as T.BufferAttribute;
     if(pos.count===p.count&&nor.count===p.count&&(p.fonte instanceof T.SkinnedMesh||pos!==p.pos||nor!==p.normal||pos.version!==p.versao||nor.version!==p.versaoNormal)){p.pos=pos;p.normal=nor;geometria(p,l);}
     if(p.tom!==tom(p.fonte.material))colorir(p,l);
     if(visivel(p.fonte))matrix.multiplyMatrices(p.fonte.matrixWorld,p.inv);else matrix.makeScale(0,0,0).setPosition(posTmp.fromBufferAttribute(p.pos,0).applyMatrix4(p.fonte.matrixWorld));
     p.bone.matrix.copy(matrix);p.bone.matrixWorldNeedsUpdate=true;
   }
 }
 atualizar();
 return {grupo,atualizar,chamadas:lotes.length,destruir(){for(const l of lotes){l.malha.skeleton.dispose();l.malha.geometry.dispose();(l.malha.material as T.Material).dispose();}grupo.clear();}};
}
