import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { FUNCOES } from "../../utils/avatar.ts";
import { CORES_CALCA, type AvatarConfigEstudio as AvatarConfig } from "../../utils/avatarEstudio.ts";
import { PALETA_ESTUDIO } from "../../utils/avatarEstudio.ts";
import { POS_BASE_BLENDER } from "./dadosBaseAvatarBlender.ts";
import { superficieEstudio } from "./superficieEstudio3d.ts";

type Peca = "camisa" | "calca" | "sapato";
type Estilo = NonNullable<AvatarConfig["estiloRoupa"]>;
type Calcado = NonNullable<AvatarConfig["calcado"]>;
type Vinculo = {a:number;b:number;t:number;barra:boolean};
type Molde = {vinculos:Vinculo[];faces:number[];bordas:Array<[number,number]>};

let referencia:Float32Array|undefined;
const moldes=new WeakMap<object,Map<string,Molde>>();
const suave=T.MathUtils.smoothstep;
function posOriginal(){
  if(!referencia){
    const bytes=Uint8Array.from(atob(POS_BASE_BLENDER),c=>c.charCodeAt(0)),raw=new DataView(bytes.buffer);
    referencia=Float32Array.from({length:bytes.length/2},(_,i)=>raw.getInt16(i*2,true)/10000);
  }
  return referencia;
}

function delimitar(peca:Peca,estilo:Estilo,calcado:Calcado,x:number,y:number,z:number){
  const ax=Math.abs(x);
  if(peca==="sapato"){
    const frente=suave(z,-.017,.080);
    const topo=calcado==="botina"?.159:calcado==="tenis"?.107:calcado==="social"?.082:.092;
    return T.MathUtils.lerp(topo,.048,frente)-y;
  }
  if(peca==="calca"){
    // A margem diagonal separa mãos e antebraços da cintura na malha original.
    const membro=T.MathUtils.lerp(.55,.208-ax-.72*Math.max(0,z-.085),suave(y,.685,.825));
    return Math.min(1.039-y,y-.066,membro);
  }
  const frente=suave(z,-.055,.028);
  const n=estilo==="social"?.062:estilo==="esportivo"?.100:estilo==="obra"?.068:.087;
  const cava=suave(ax,.027,n);
  const gola=1.465-frente*(estilo==="social"?.095:.100)*(1-cava)-.046*(1-frente)*(1-cava);
  const manga=estilo==="esportivo"?1.28:estilo==="social"?1.18:estilo==="obra"?1.207:1.222;
  const barra=1.009-.010*(1-frente)+.010*Math.sin(ax*13);
  return Math.min(y-T.MathUtils.lerp(barra,manga,suave(ax,.174,.212)),gola-y);
}

function molde(peca:Peca,estilo:Estilo,calcado:Calcado,idx:T.BufferAttribute,orig:Float32Array){
  const chave=peca==="camisa"?peca+":"+estilo:peca==="sapato"?peca+":"+calcado:peca;
  const cache=moldes.get(idx.array)??new Map<string,Molde>();
  moldes.set(idx.array,cache);
  const existente=cache.get(chave);
  if(existente)return existente;
  const sc=new Float32Array(orig.length/3);
  for(let i=0;i<sc.length;i++)sc[i]=delimitar(peca,estilo,calcado,orig[3*i],orig[3*i+1],orig[3*i+2]);
  const vinculos:Vinculo[]=[],faces:number[]=[],vertices=new Map<number,number>();
  function ponto(a:number,b:number,t:number){
    if(a>b){[a,b]=[b,a];t=1-t;}
    // Um vértice único por aresta cortada mantém a borda contínua.
    if(t<=1e-5){b=a;t=0;}else if(t>=1-1e-5){a=b;t=0;}
    const key=a*sc.length+b;
    let j=vertices.get(key);
    if(j===undefined){j=vinculos.length;vinculos.push({a,b,t,barra:a!==b||Math.abs(sc[a])<1e-5});vertices.set(key,j);}
    return j;
  }
  for(let i=0;i<idx.count;i+=3){
    const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)], poligono:number[]=[];
    for(let k=0;k<3;k++){
      const a=tri[k], b=tri[(k+1)%3], sa=sc[a], sb=sc[b];
      if(sa>=0)poligono.push(ponto(a,a,0));
      if((sa>=0)!==(sb>=0))poligono.push(ponto(a,b,sa/(sa-sb)));
    }
    for(let k=1;k+1<poligono.length;k++){
      const a=poligono[0], b=poligono[k], c=poligono[k+1];
      if(a!==b&&a!==c&&b!==c)faces.push(a,b,c);
    }
  }
  const arestas=new Map<number,{origem:number;destino:number;n:number}>();
  for(let i=0;i<faces.length;i+=3)for(let k=0;k<3;k++){
    const a=faces[i+k],b=faces[i+(k+1)%3],chave=Math.min(a,b)*vinculos.length+Math.max(a,b);
    const aresta=arestas.get(chave);
    if(aresta)aresta.n++;else arestas.set(chave,{origem:a,destino:b,n:1});
  }
  const bordas:Array<[number,number]>=[];
  for(const e of arestas.values())if(e.n===1)bordas.push([e.origem,e.destino]);
  const resultado={vinculos,faces,bordas};cache.set(chave,resultado);return resultado;
}

const corPadraoCalcado:Record<Calcado,string>={padrao:"#554439",botina:"#4b3d33",tenis:"#eee9da",social:"#261f21",casual:"#755741"};

function camada(corpo:T.Mesh,peca:Peca,estilo:Estilo,calcado:Calcado,c:Partial<AvatarConfig>){
  const g=corpo.geometry, p=g.getAttribute("position"), n=g.getAttribute("normal");
  const orig=(g.getAttribute("referenciaRoupa")?.array as Float32Array|undefined)??posOriginal();
  const idx=g.getIndex();
  if(!idx||p.count!==orig.length/3||!n)return null;
  const padrao=c.funcao?FUNCOES[c.funcao].camisa:"#607685";
  const corCamisa=c.corRoupa&&c.corRoupa!=="funcao"?PALETA_ESTUDIO[c.corRoupa]:estilo==="funcao"?padrao:
    ({casual:"#357177",social:"#dddcd0",esportivo:"#3c547f",obra:"#59626b"}[estilo]);
  const corCalca=c.corCalca&&c.corCalca!=="padrao"?CORES_CALCA[c.corCalca]:estilo==="social"?"#393948":estilo==="esportivo"?"#273b47":"#4b6080";
  const base=new T.Color(peca==="camisa"?corCamisa:peca==="calca"?corCalca:corPadraoCalcado[calcado]);
  const m=molde(peca,estilo,calcado,idx,orig);
  const quantidade=m.vinculos.length, interiores=new Map<number,number>();
  // A face interna de cada bainha continua a malha: nada de borda infinitamente fina.
  for(const borda of m.bordas)for(const k of borda)if(!interiores.has(k))interiores.set(k,quantidade+interiores.size);
  const count=quantidade+interiores.size;
  const coords=new Float32Array(count*3), cores=new Float32Array(coords.length), estampa=new Float32Array(count);
  const afastamentos=new Float32Array(quantidade);
  const cor=new T.Color(), colete=new T.Color("#cf752d"), refletivo=new T.Color("#e2d8ae");
  const escuroCalcado=new T.Color(calcado==="tenis"||calcado==="casual"?"#a09e93":"#212227");
  const normal=new T.Vector3(), esportivo=new T.Color("#e6ebee");
  const roupaObra=estilo==="obra"||(estilo==="funcao"&&!!c.funcao&&["engenheiro","pedreiro","armador"].includes(c.funcao));
  for(let j=0;j<m.vinculos.length;j++){
    const {a,b,t,barra}=m.vinculos[j], i=j*3;
    const x=T.MathUtils.lerp(orig[3*a],orig[3*b],t), y=T.MathUtils.lerp(orig[3*a+1],orig[3*b+1],t), z=T.MathUtils.lerp(orig[3*a+2],orig[3*b+2],t);
    const ax=Math.abs(x);
    normal.set(T.MathUtils.lerp(n.getX(a),n.getX(b),t),T.MathUtils.lerp(n.getY(a),n.getY(b),t),T.MathUtils.lerp(n.getZ(a),n.getZ(b),t)).normalize();
    let volume=peca==="camisa"?.012:peca==="calca"?.015:.016;
    if(peca==="camisa"){
      const manga=suave(ax,.126,.209);
      volume+=.008*(1-manga)*Math.exp(-((y-1.14)**2)/.015)+.004*manga;
      // A camisa passa por fora da calça. As duas peças partem da mesma pele;
      // sem esta folga progressiva suas geometrias se cruzam perto da bainha.
      const camisaSobreCalca=(1-suave(y,1.043,1.100))*(1-manga);
      volume+=.015*camisaSobreCalca;
      volume+=.0023*Math.sin(y*103+z*27+x*41)*(1-manga)*(1-.5*camisaSobreCalca);
    }else if(peca==="calca"){
      volume+=.009*Math.exp(-((y-.35)**2)/.04)+.002*Math.sin(y*83+ax*56);
    }else{
      volume+=.012*suave(z,.035,.14);
    }
    if(barra)volume+=.002;
    afastamentos[j]=volume;
    const realX=T.MathUtils.lerp(p.getX(a),p.getX(b),t), realY=T.MathUtils.lerp(p.getY(a),p.getY(b),t), realZ=T.MathUtils.lerp(p.getZ(a),p.getZ(b),t);
    let py=realY+normal.y*volume;
    if(peca==="sapato"){
      // Uma sola comum evita projeções/dentes abaixo do plano dos pés.
      py=Math.max(-.009,py);
      if(z>.025)py=Math.max(py,realY+.014*suave(y,.008,.041)*suave(z,.025,.13));
    }
    coords.set([realX+normal.x*volume,py,realZ+normal.z*volume],i);
    estampa[j]=peca==="camisa"&&!barra?1:0;
    cor.copy(base).multiplyScalar(barra?.78:.96+.047*Math.sin(y*92+z*65+x*31));
    if(peca==="camisa"&&roupaObra&&ax>.036&&ax<.147&&y>1.037&&y<1.435){
      cor.lerp(colete,.80);
      if(Math.abs(ax-.094)<.010||Math.abs(y-1.111)<.012)cor.lerp(refletivo,.94);
      estampa[j]=0;
    }else if(peca==="camisa"&&estilo==="social"&&ax<.008&&z>.025){
      cor.multiplyScalar(.82);estampa[j]=0;
    }else if(peca==="camisa"&&estilo==="esportivo"&&Math.abs(y-1.294-ax*.11)<.012&&ax>.05){
      cor.lerp(esportivo,.75);estampa[j]=0;
    }else if(peca==="sapato"){
      if(y<.027)cor.lerp(escuroCalcado,.94);
      else if(y<.036)cor.lerp(escuroCalcado,.59);
    }
    cores.set([cor.r,cor.g,cor.b],i);
    const interno=interiores.get(j);
    if(interno!==undefined){
      const x=coords[i]-normal.x*.0037,y=coords[i+1]-normal.y*.0037,z=coords[i+2]-normal.z*.0037;
      coords.set([x,peca==="sapato"?Math.max(-.009,y):y,z],interno*3);
      cores.set([cor.r*.64,cor.g*.64,cor.b*.64],interno*3);
    }
  }
  const resultado=new T.BufferGeometry();
  resultado.setAttribute("position",new T.BufferAttribute(coords,3));
  resultado.setAttribute("color",new T.BufferAttribute(cores,3));
  resultado.setAttribute("estampa",new T.BufferAttribute(estampa,1));
  const faces=m.faces.slice();
  for(const [a,b] of m.bordas)faces.push(b,a,interiores.get(a)!,b,interiores.get(a)!,interiores.get(b)!);
  resultado.setIndex(faces);resultado.computeVertexNormals();resultado.computeBoundingSphere();
  const material=superficieEstudio(new T.MeshStandardMaterial({color:"#fff",vertexColors:true,roughness:peca==="sapato"?.64:.84,side:T.DoubleSide}),peca==="sapato"?"couro":"tecido",peca==="camisa"?c.estampa:"lisa");
  const mesh=new T.Mesh(resultado,material);mesh.name=peca;mesh.castShadow=true;mesh.receiveShadow=true;
  mesh.userData.acompanharPele=()=>{
    const posto=resultado.getAttribute("position");
    for(let j=0;j<m.vinculos.length;j++){
      const {a,b,t}=m.vinculos[j];
      normal.set(T.MathUtils.lerp(n.getX(a),n.getX(b),t),T.MathUtils.lerp(n.getY(a),n.getY(b),t),T.MathUtils.lerp(n.getZ(a),n.getZ(b),t)).normalize();
      const volume=afastamentos[j];
      const x=T.MathUtils.lerp(p.getX(a),p.getX(b),t)+normal.x*volume;
      const y=T.MathUtils.lerp(p.getY(a),p.getY(b),t)+normal.y*volume;
      const z=T.MathUtils.lerp(p.getZ(a),p.getZ(b),t)+normal.z*volume;
      posto.setXYZ(j,x,peca==="sapato"?Math.max(-.008,y):y,z);
      const interno=interiores.get(j);
      if(interno!==undefined)posto.setXYZ(interno,x-normal.x*.0037,peca==="sapato"?Math.max(-.009,y-normal.y*.0037):y-normal.y*.0037,z-normal.z*.0037);
    }
    posto.needsUpdate=true;resultado.computeVertexNormals();
  };
  return mesh;
}
function adicionarRadio(corpo:T.Mesh,raiz:T.Group,vestido:boolean){
  const pos=corpo.geometry.getAttribute("position");
  const orig=(corpo.geometry.getAttribute("referenciaRoupa")?.array as Float32Array|undefined)??posOriginal();
  if(pos.count!==orig.length/3)return;
  let iMin=-1,dMin=Infinity;
  for(let i=0;i<pos.count;i++){
    const x=orig[i*3], y=orig[i*3+1], z=orig[i*3+2];
    const d=(x+.118)**2+(y-1.052)**2+(z-.074)**2;
    if(d<dMin){iMin=i;dMin=d;}
  }
  if(iMin<0)return;
  const radio=new T.Group();radio.name="radio";raiz.add(radio);
  const posicionar=()=>radio.position.set(pos.getX(iMin),pos.getY(iMin),pos.getZ(iMin)+(vestido?.033:.019));
  radio.userData.acompanharPele=posicionar;posicionar();
  const casco=new T.MeshStandardMaterial({color:"#252831",roughness:.66}), borracha=new T.MeshStandardMaterial({color:"#151717",roughness:.91});
  const luz=new T.MeshStandardMaterial({color:"#8da570",emissive:"#4b7537",emissiveIntensity:.25,roughness:.46});
  function parte(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);radio.add(mesh);
  }
  parte(new RoundedBoxGeometry(.045,.074,.026,3,.005),casco,0,0,0);
  parte(new T.CylinderGeometry(.0025,.0029,.041,8),borracha,-.012,.054,0);
  parte(new RoundedBoxGeometry(.025,.013,.003,2,.001),luz,0,.018,.014);
  for(let i=0;i<3;i++)parte(new T.BoxGeometry(.026,.002,.002),borracha,0,-.008-.005*i,.014);
}

export function montarRoupasBaseAvatarBlender(corpo:T.Mesh,c:Partial<AvatarConfig>){
  const raiz=new T.Group();raiz.name="Vestuário";
  const estilo=c.estiloRoupa??"casual";
  const calcado=c.calcado==="padrao"?(estilo==="obra"?"botina":estilo==="esportivo"?"tenis":estilo==="social"?"social":"casual"):c.calcado;
  if(c.estiloRoupa)for(const peca of ["calca","camisa"] as const){
    const malha=camada(corpo,peca,estilo,calcado??"padrao",c);
    if(malha)raiz.add(malha);
  }
  if(calcado){
    const malha=camada(corpo,"sapato",estilo,calcado,c);if(malha)raiz.add(malha);
  }
  if(c.acessorio==="radio")adicionarRadio(corpo,raiz,!!c.estiloRoupa);
  const dispose=()=>{
    const materiais=new Set<T.Material>();
    raiz.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();for(const m of (Array.isArray(o.material)?o.material:[o.material]))materiais.add(m);}});
    for(const m of materiais)m.dispose();
  };
  return {raiz,dispose};
}
