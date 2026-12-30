import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
/** Rig reutilizado pelo visor e pela arena: geometrias autorais fundidas em uma malha
 * colorida, sem texturas externas. X = frente, Y = lateral, Z = altura. */
export type PontoFamiliar=[number,number,number];
export type PoseFamiliarPermanente={tempo:number;andar:number;ataque:number;dirX?:number;dirY?:number};
const V=(p:PontoFamiliar)=>new T.Vector3(...p);
export function criarRigFamiliarPermanente(){
 const bones:T.Bone[]=[],gs:T.BufferGeometry[]=[],grupo=new T.Group(),nomes=new Set<string>();
 const root=new T.Bone();root.name="corpo";bones.push(root);
 function osso(nome:string,p:PontoFamiliar,pai=root){const b=new T.Bone();b.name=nome;b.position.set(...p);pai.add(b);bones.push(b);return b;}
 function add(nome:string,g:T.BufferGeometry,cor:string,b=root,rot?:PontoFamiliar,centro?:PontoFamiliar){
  nomes.add(nome);if(rot)g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);if(centro)g.translate(...centro);
  // Partes fornecidas na posição bind global do modelo; ossos atuam rígidos sobre os detalhes.
  if(g.index){const orig=g;g=g.toNonIndexed();orig.dispose();}
  if(!g.getAttribute("normal"))g.computeVertexNormals();for(const a of Object.keys(g.attributes))if(a!=="position"&&a!=="normal")g.deleteAttribute(a);
  const pos=g.getAttribute("position"),cores=new Float32Array(pos.count*3),skin=new Uint16Array(pos.count*4),pesos=new Float32Array(pos.count*4),c=new T.Color(cor),iBone=bones.indexOf(b);
  let min=Infinity,max=-Infinity;for(let i=0;i<pos.count;i++){min=Math.min(min,pos.getZ(i));max=Math.max(max,pos.getZ(i));}
  for(let i=0;i<pos.count;i++){const f=(pos.getZ(i)-min)/Math.max(.001,max-min),tom=c.clone().multiplyScalar(.86+.16*f+.045*Math.sin(pos.getX(i)*31+pos.getY(i)*23));cores.set([tom.r,tom.g,tom.b],i*3);skin[i*4]=iBone;pesos[i*4]=1;}
  g.setAttribute("color",new T.BufferAttribute(cores,3));g.setAttribute("skinIndex",new T.BufferAttribute(skin,4));g.setAttribute("skinWeight",new T.BufferAttribute(pesos,4));gs.push(g);
 }
 function elipse(nome:string,p:PontoFamiliar,s:PontoFamiliar,cor:string,b=root,rot?:PontoFamiliar,n=12){add(nome,new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.65))).scale(...s),cor,b,rot,p);}
 function haste(nome:string,a:PontoFamiliar,b:PontoFamiliar,ra:number,rb:number,cor:string,o=root,n=8){const va=V(a),vb=V(b),d=vb.clone().sub(va),g=new T.CylinderGeometry(rb,ra,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...va.add(vb).multiplyScalar(.5).toArray());add(nome,g,cor,o);}
 function curva(nome:string,ps:PontoFamiliar[],ra:number,rb:number,cor:string,o=root,n=14,l=7){
  const spline=new T.CatmullRomCurve3(ps.map(V)),frames=spline.computeFrenetFrames(n,false),positions:number[]=[],idx:number[]=[];
  for(let j=0;j<=n;j++){const u=j/n,p=spline.getPointAt(u),r=ra+(rb-ra)*u;for(let k=0;k<l;k++){const a=2*Math.PI*k/l;const q=p.clone().addScaledVector(frames.normals[j],r*Math.cos(a)).addScaledVector(frames.binormals[j],r*Math.sin(a));positions.push(...q.toArray());}}
  for(let j=0;j<n;j++)for(let k=0;k<l;k++){const a=j*l+k,b=j*l+(k+1)%l,c=a+l,d=b+l;idx.push(a,b,c,b,d,c);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setIndex(idx);g.computeVertexNormals();add(nome,g,cor,o);
 }
 /** Pétala/pena esculpida: bordas curvas, raiz grossa, ponta natural, nervura elevada. */
 function folha(nome:string,a:PontoFamiliar,b:PontoFamiliar,w:number,cor:string,o=root,curv=.025){
  const x=V(a),y=V(b),d=y.clone().sub(x),l=d.clone().cross(new T.Vector3(0,0,1)).normalize();if(l.lengthSq()<.1)l.set(0,1,0);
  const p:number[]=[],idx:number[]=[];for(let j=0;j<=6;j++){const f=j/6,c=x.clone().addScaledVector(d,f);const r=w*Math.sin(Math.PI*f)**.72+.001;for(const k of [-1,0,1])p.push(...c.clone().addScaledVector(l,k*r).add(new T.Vector3(0,0,curv*(1-Math.abs(k))*Math.sin(Math.PI*f))).toArray());}
  for(let j=0;j<6;j++)for(let k=0;k<2;k++){const a=j*3+k,b=a+1,c=a+3,d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(nome,g,cor,o);
 }
 function olho(p:PontoFamiliar,l:number,cor:string,osso=root,r=.04){
  elipse("órbita de olho",p,[r*.95,r*.50,r], "#413227",osso,undefined,10);
  const q:PontoFamiliar=[p[0]+r*.15,p[1]+l*r*.38,p[2]+r*.03];
  elipse("íris",q,[r*.61,r*.25,r*.69],cor,osso,undefined,10);
  elipse("pupila",[q[0]+r*.08,q[1]+l*r*.19,q[2]],[r*.27,r*.12,r*.44],"#191b19",osso,undefined,8);
  elipse("brilho do olho",[q[0]+r*.04,q[1]+l*r*.25,q[2]+r*.20],[r*.19,r*.10,r*.17],"#fff4da",osso,undefined,6);
 }
 function concluir(animar:(p:PoseFamiliarPermanente)=>void){
  const geometria=mergeGeometries(gs,false);for(const g of gs)g.dispose();if(!geometria)throw new Error("Rig familiar sem malha");
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,metalness:.08,side:T.DoubleSide}),malha=new T.SkinnedMesh(geometria,material);
  grupo.add(malha);malha.add(root);grupo.updateMatrixWorld(true);const esqueleto=new T.Skeleton(bones);malha.bind(esqueleto);malha.frustumCulled=false;
  return {grupo,malha,nomes,ossos:bones.length,triangulos:geometria.attributes.position.count/3,chamadas:1,animar(p:PoseFamiliarPermanente){animar(p);grupo.updateMatrixWorld(true);esqueleto.update();},destruir(){grupo.removeFromParent();esqueleto.dispose();geometria.dispose();material.dispose();}};
 }
 return {grupo,root,osso,add,elipse,haste,curva,folha,olho,concluir};
}
export type RigFamiliarPermanente=ReturnType<typeof criarRigFamiliarPermanente>;
/** Peças de arnês encaixadas no torso; sem acessórios que flutuam. */
export function arnêsFamiliarPermanente(r:RigFamiliarPermanente,centro:PontoFamiliar,larg:number,alto:number,cor:string,metal:string){
 const [x,y,z]=centro,{curva,elipse}=r;const pts:PontoFamiliar[]=[];
 for(let i=0;i<=12;i++){const t=i/12*2*Math.PI;pts.push([x,y+larg*Math.cos(t),z+alto*Math.sin(t)]);}
 curva("arnês de couro",pts,.018,.018,cor,r.root,16,5);
 elipse("fecho do arnês",[x,y,z+alto*.98],[.035,.035,.017],metal,r.root,undefined,8);
 elipse("pedra do fecho",[x,y,z+alto+.012],[.017,.017,.009],"#d6c9a2",r.root,undefined,7);
}
