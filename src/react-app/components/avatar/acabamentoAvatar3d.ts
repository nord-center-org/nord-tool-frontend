import * as T from "three";
import { ACABAMENTO_TECIDO } from "./superficieEstudio3d.ts";

/**
 * Acabamento de estúdio do avatar: oclusão de ambiente assada nos vértices, materiais
 * físicos (pele com brilho aveludado, olhos úmidos, tecido), sombra de contato e o
 * movimento de repouso (respiração, peso trocando de perna, cabeça olhando em volta).
 * Tudo é calculado no próprio navegador a partir da base aprovada: sem texturas,
 * modelos ou serviços externos.
 */

const suave=T.MathUtils.smoothstep;
const gauss=(v:number,m:number,s:number)=>Math.exp(-(((v-m)/s)**2));

// ---------------------------------------------------------------------------
// Oclusão de ambiente por grade de voxels
// ---------------------------------------------------------------------------

const DIRECOES_AO=(()=>{
  // Hemisfério em espiral de Fibonacci (eixo +Z), pesado pelo cosseno.
  const n=12,lista:T.Vector3[]=[];
  for(let i=0;i<n;i++){
    const z=Math.sqrt(1-(i+.5)/n), r=Math.sqrt(1-z*z), a=i*2.399963;
    lista.push(new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,z));
  }
  return lista;
})();

type Alvo={malha:T.Mesh;forca:number};
const ehFio=(m:T.Mesh)=>(m.material as T.Material).type==="ShaderMaterial";

/**
 * Escurece dobras, axilas, entre as pernas, sob o queixo, orelhas e o encontro da roupa
 * com a pele. Multiplica a cor de vértice (cria uma, se a malha não tiver), sem tocar
 * nos buffers compartilhados da base.
 */
export function aplicarOclusaoAvatar(raiz:T.Object3D,celula=.011,alcance=.2){
  raiz.updateMatrixWorld(true);
  const malhas:T.Mesh[]=[];
  raiz.traverse(o=>{if((o as T.Mesh).isMesh&&(o as T.Mesh).visible)malhas.push(o as T.Mesh);});
  if(!malhas.length)return;
  const caixa=new T.Box3();
  for(const m of malhas)caixa.expandByObject(m,true);
  caixa.expandByScalar(alcance+celula*2);
  const nx=Math.ceil((caixa.max.x-caixa.min.x)/celula),ny=Math.ceil((caixa.max.y-caixa.min.y)/celula),nz=Math.ceil((caixa.max.z-caixa.min.z)/celula);
  const grade=new Uint8Array(nx*ny*nz);
  const ox=caixa.min.x,oy=caixa.min.y,oz=caixa.min.z,inv=1/celula;
  const marcar=(x:number,y:number,z:number)=>{
    const i=Math.floor((x-ox)*inv),j=Math.floor((y-oy)*inv),k=Math.floor((z-oz)*inv);
    if(i>=0&&j>=0&&k>=0&&i<nx&&j<ny&&k<nz)grade[(k*ny+j)*nx+i]=1;
  };
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3();
  const mundo:Float32Array[]=[];
  for(const m of malhas){
    const pos=m.geometry.getAttribute("position") as T.BufferAttribute;
    const w=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);w[3*i]=p.x;w[3*i+1]=p.y;w[3*i+2]=p.z;}
    mundo.push(w);
    if(ehFio(m)){ // fios: só os pontos da linha central já bastam para sombrear couro e nuca
      for(let i=0;i<pos.count;i+=2)marcar(w[3*i],w[3*i+1],w[3*i+2]);
      continue;
    }
    const idx=m.geometry.getIndex(), n=idx?idx.count:pos.count;
    for(let t=0;t+2<n;t+=3){
      const ia=idx?idx.getX(t):t,ib=idx?idx.getX(t+1):t+1,ic=idx?idx.getX(t+2):t+2;
      a.fromArray(w,3*ia);b.fromArray(w,3*ib);c.fromArray(w,3*ic);
      const lado=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));
      const passos=Math.min(24,Math.max(1,Math.ceil(lado*inv*1.6)));
      for(let u=0;u<=passos;u++)for(let v=0;v<=passos-u;v++){
        const s=u/passos,r=v/passos,q=1-s-r;
        marcar(a.x*q+b.x*s+c.x*r,a.y*q+b.y*s+c.y*r,a.z*q+b.z*s+c.z*r);
      }
    }
  }
  const alvos:Alvo[]=[];
  for(const m of malhas){
    if(ehFio(m))continue;
    const mat=m.material as T.Material|T.Material[];
    const lista=Array.isArray(mat)?mat:[mat];
    if(!lista.every(x=>(x as T.MeshStandardMaterial).isMeshStandardMaterial))continue;
    const pos=m.geometry.getAttribute("position");
    alvos.push({malha:m,forca:/^Olho/.test(m.name)?.55:pos.count<400?.6:1});
  }
  const tangente=new T.Vector3(),bi=new T.Vector3(),dir=new T.Vector3(),nrm=new T.Vector3();
  const nm=new T.Matrix3();
  const passosMax=Math.ceil(alcance*inv);
  for(const {malha,forca} of alvos){
    const g=malha.geometry;
    if(!g.getAttribute("normal"))g.computeVertexNormals();
    const pos=g.getAttribute("position"),nor=g.getAttribute("normal");
    const w=mundo[malhas.indexOf(malha)];
    nm.getNormalMatrix(malha.matrixWorld);
    const ao=new Float32Array(pos.count);
    for(let i=0;i<pos.count;i++){
      nrm.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();
      tangente.set(Math.abs(nrm.y)<.9?0:1,Math.abs(nrm.y)<.9?1:0,0).cross(nrm).normalize();
      bi.crossVectors(nrm,tangente);
      let livre=0;
      for(const d of DIRECOES_AO){
        dir.copy(tangente).multiplyScalar(d.x).addScaledVector(bi,d.y).addScaledVector(nrm,d.z);
        let x=w[3*i]+nrm.x*celula*1.9,y=w[3*i+1]+nrm.y*celula*1.9,z=w[3*i+2]+nrm.z*celula*1.9;
        let visto=1;
        for(let s=1;s<=passosMax;s++){
          x+=dir.x*celula;y+=dir.y*celula;z+=dir.z*celula;
          const gi=Math.floor((x-ox)*inv),gj=Math.floor((y-oy)*inv),gk=Math.floor((z-oz)*inv);
          if(gi<0||gj<0||gk<0||gi>=nx||gj>=ny||gk>=nz)break;
          if(grade[(gk*ny+gj)*nx+gi]){visto=.08+.92*(s/passosMax)**1.6;break;}
        }
        livre+=visto;
      }
      ao[i]=livre/DIRECOES_AO.length;
    }
    // Uma passada de média com os vizinhos tira o pontilhado da grade.
    const idx=g.getIndex();
    if(idx){
      const soma=Float32Array.from(ao),cont=new Float32Array(pos.count).fill(1);
      for(let t=0;t+2<idx.count;t+=3){
        const v=[idx.getX(t),idx.getX(t+1),idx.getX(t+2)];
        for(const p0 of v)for(const p1 of v)if(p0!==p1){soma[p0]+=ao[p1];cont[p0]++;}
      }
      for(let i=0;i<pos.count;i++)ao[i]=soma[i]/cont[i];
    }
    const antiga=g.getAttribute("color");
    const cor=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){
      const f=1-forca*(1-(.30+.70*Math.pow(ao[i],1.25)));
      for(let k=0;k<3;k++)cor[3*i+k]=(antiga?antiga.getComponent(i,k):1)*f;
    }
    g.setAttribute("color",new T.BufferAttribute(cor,3));
    g.userData.oclusaoAvatar=ao;
    for(const m of Array.isArray(malha.material)?malha.material:[malha.material]){
      const s=m as T.MeshStandardMaterial;
      if(!s.vertexColors){s.vertexColors=true;s.needsUpdate=true;}
    }
  }
}

// ---------------------------------------------------------------------------
// Materiais físicos
// ---------------------------------------------------------------------------

function paraFisico(antigo:T.MeshStandardMaterial,extra:Partial<T.MeshPhysicalMaterialParameters>){
  const novo=new T.MeshPhysicalMaterial();
  T.MeshStandardMaterial.prototype.copy.call(novo,antigo);
  // A cópia da base apaga o define do material físico; o da trama presa ao repouso continua.
  novo.defines={...antigo.defines,STANDARD:"",PHYSICAL:""};
  // copy() não leva o shader customizado (microrrelevo e estampa do Estúdio).
  novo.onBeforeCompile=antigo.onBeforeCompile;
  novo.customProgramCacheKey=antigo.customProgramCacheKey;
  novo.setValues(extra);
  return novo;
}

/** Troca pele, olhos e tecidos por versões físicas. Devolve o descarte do que criou. */
export function refinarMateriaisAvatar(raiz:T.Object3D){
  const criados=new Set<T.Material>(), trocas=new Map<T.Material,T.Material>();
  const trocar=(m:T.Material,fazer:()=>T.Material)=>{
    let n=trocas.get(m);
    if(!n){n=fazer();trocas.set(m,n);criados.add(n);}
    return n;
  };
  raiz.traverse(o=>{
    const malha=o as T.Mesh;
    if(!malha.isMesh)return;
    const lista=Array.isArray(malha.material)?malha.material:[malha.material];
    const novos=lista.map(m=>{
      const s=m as T.MeshStandardMaterial;
      if(!s.isMeshStandardMaterial||(s as T.MeshPhysicalMaterial).isMeshPhysicalMaterial)return m;
      if(malha.name==="NordTool | anatomia humana"){
        // Pele: brilho aveludado avermelhado nas bordas (imita a luz que atravessa a pele)
        // e uma camada fina de oleosidade que dá o reflexo do rosto.
        // O veludo da borda segue o próprio tom (só um pouco mais quente) e é fraco: antes ele era vermelho
        // e forte, e o corpo ficava com a frente escura e o contorno avermelhado em qualquer cor de pele.
        const tom=s.color.clone();
        const borda=tom.clone().lerp(new T.Color(tom.r*1.08+.03,tom.g*.9,tom.b*.82),.6).multiplyScalar(.55);
        return trocar(m,()=>paraFisico(s,{roughness:.58,sheen:.22,sheenRoughness:.55,sheenColor:borda,
          specularIntensity:.45,specularColor:new T.Color("#fff6f0"),clearcoat:.05,clearcoatRoughness:.45,envMapIntensity:.6}));
      }
      if(/^Olho/.test(malha.name))return trocar(m,()=>paraFisico(s,{roughness:.32,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1}));
      if(malha.name==="calca"||malha.name==="camisa"||malha.name==="intimaBaixo"||malha.name==="intimaCima"){
        // Cada tecido tem o seu brilho: cetim e nylon refletem, moletom e veludo ficam aveludados.
        const a=ACABAMENTO_TECIDO[s.userData.tecido as string]??{sheen:.6,sheenRugosidade:.78};
        return trocar(m,()=>paraFisico(s,{sheen:a.sheen,sheenRoughness:a.sheenRugosidade,sheenColor:s.color.clone().lerp(new T.Color("#ffffff"),.5).multiplyScalar(.4),envMapIntensity:.45}));
      }
      if(malha.name==="sapato"){
        // Verniz do social brilha; couro da botina tem um fosco acetinado; tênis e camurça ficam foscos.
        const t=s.userData.tecido as string|undefined;
        const verniz=t==="verniz"?.7:t==="couro"?.2:0;
        return trocar(m,()=>paraFisico(s,{clearcoat:verniz,clearcoatRoughness:t==="verniz"?.12:.5,envMapIntensity:t==="verniz"?1:.6,
          ...(t==="camurca"?{sheen:.7,sheenRoughness:.7,sheenColor:new T.Color(.28,.27,.26)}:{})}));
      }
      return m;
    });
    malha.material=Array.isArray(malha.material)?novos:novos[0];
  });
  return ()=>criados.forEach(m=>m.dispose());
}

// ---------------------------------------------------------------------------
// Luz de estúdio e sombra de contato
// ---------------------------------------------------------------------------

/** Sombra de contato macia sob os pés (o mapa de sombra sozinho deixa o pé "flutuando"). */
export function sombraContatoAvatar(){
  const n=64,dados=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)/n*2-1,y=(j+.5)/n*2-1,r=Math.hypot(x,y);
    const a=Math.pow(Math.max(0,1-r),1.8);
    dados.set([0,0,0,Math.round(255*a)],(j*n+i)*4);
  }
  const textura=new T.DataTexture(dados,n,n);textura.needsUpdate=true;
  const material=new T.MeshBasicMaterial({map:textura,transparent:true,depthWrite:false,opacity:.5,color:"#2a2420"});
  const plano=new T.PlaneGeometry(.62,.46);
  const malha=new T.Mesh(plano,material);
  malha.rotation.x=-Math.PI/2;malha.position.set(0,-.0125,.012);malha.renderOrder=1;
  malha.name="Sombra de contato";
  return {malha,dispose:()=>{textura.dispose();material.dispose();plano.dispose();}};
}

// ---------------------------------------------------------------------------
// Movimento de repouso
// ---------------------------------------------------------------------------

/**
 * Deslocamento de repouso no espaço do mundo (metros, pés em y=0).
 * Função pura, igual à do shader, para testes e para quem quiser assar o movimento.
 */
export function posicaoRepouso(p:T.Vector3,t:number,forca=1,saida=new T.Vector3()){
  const {resp,yaw,pitch,lado,frente}=fasesRepouso(t,forca);
  let x=p.x,y=p.y,z=p.z;
  const ax=Math.abs(x),tronco=1-suave(ax,.15,.21),frenteCorpo=suave(z,-.02,.08);
  z+=resp*(.0035*gauss(y,1.30,.10)+.0018*gauss(y,1.08,.07))*tronco*frenteCorpo;
  y+=resp*.0022*suave(y,1.18,1.42);
  // Cabeça gira sobre o pescoço.
  const wc=suave(y,1.46,1.56)*(1-suave(ax,.13,.18));
  if(wc>0){
    const a=yaw*wc,b=pitch*wc;
    let dx=x,dy=y-1.50,dz=z+.015;
    const cx=dx*Math.cos(a)+dz*Math.sin(a), cz=-dx*Math.sin(a)+dz*Math.cos(a);dx=cx;dz=cz;
    const cy=dy*Math.cos(b)-dz*Math.sin(b), cz2=dy*Math.sin(b)+dz*Math.cos(b);dy=cy;dz=cz2;
    x=dx;y=dy+1.50;z=dz-.015;
  }
  // O corpo inteiro troca o peso de perna; os pés ficam no chão.
  const wp=suave(y,0,.55);
  const ga=lado*wp,gb=frente*wp,py=y-.04;
  const lx=x*Math.cos(ga)-py*Math.sin(ga), ly=x*Math.sin(ga)+py*Math.cos(ga);
  const fy=ly*Math.cos(gb)-z*Math.sin(gb), fz=ly*Math.sin(gb)+z*Math.cos(gb);
  return saida.set(lx,fy+.04,fz);
}

export function fasesRepouso(t:number,forca=1){
  return {
    resp:Math.sin(t*1.5)*forca,
    yaw:(.6*Math.sin(t*.53+.7)+.4*Math.sin(t*.21))*.045*forca,
    pitch:Math.sin(t*.71+2.1)*.018*forca,
    lado:(.6*Math.sin(t*.9)+.4*Math.sin(t*.37+1.3))*.0065*forca,
    frente:Math.sin(t*.6+.4)*.003*forca,
  };
}

const GLSL_REPOUSO=/* glsl */`
uniform float nordTempo;
uniform float nordForca;
float nordSuave(float a,float b,float x){float t=clamp((x-a)/(b-a),0.0,1.0);return t*t*(3.0-2.0*t);}
float nordGauss(float v,float m,float s){float d=(v-m)/s;return exp(-d*d);}
vec3 nordRepouso(vec3 p){
  float t=nordTempo,f=nordForca;
  float resp=sin(t*1.5)*f;
  float yaw=(.6*sin(t*.53+.7)+.4*sin(t*.21))*.045*f;
  float pitch=sin(t*.71+2.1)*.018*f;
  float lado=(.6*sin(t*.9)+.4*sin(t*.37+1.3))*.0065*f;
  float frente=sin(t*.6+.4)*.003*f;
  float x=p.x,y=p.y,z=p.z,ax=abs(x);
  float tronco=1.0-nordSuave(.15,.21,ax),frenteCorpo=nordSuave(-.02,.08,z);
  z+=resp*(.0035*nordGauss(y,1.30,.10)+.0018*nordGauss(y,1.08,.07))*tronco*frenteCorpo;
  y+=resp*.0022*nordSuave(1.18,1.42,y);
  float wc=nordSuave(1.46,1.56,y)*(1.0-nordSuave(.13,.18,ax));
  if(wc>0.0){
    float a=yaw*wc,b=pitch*wc;
    float dx=x,dy=y-1.50,dz=z+.015;
    float cx=dx*cos(a)+dz*sin(a),cz=-dx*sin(a)+dz*cos(a);dx=cx;dz=cz;
    float cy=dy*cos(b)-dz*sin(b),cz2=dy*sin(b)+dz*cos(b);dy=cy;dz=cz2;
    x=dx;y=dy+1.50;z=dz-.015;
  }
  float wp=nordSuave(0.0,.55,y);
  float ga=lado*wp,gb=frente*wp,py=y-.04;
  float lx=x*cos(ga)-py*sin(ga),ly=x*sin(ga)+py*cos(ga);
  float fy=ly*cos(gb)-z*sin(gb),fz=ly*sin(gb)+z*cos(gb);
  return vec3(lx,fy+.04,fz);
}
`;

const PROJETAR_PADRAO="#include <project_vertex>";
const PROJETAR_REPOUSO=/* glsl */`
vec4 mvPosition = modelMatrix * vec4( transformed, 1.0 );
mvPosition.xyz = nordRepouso( mvPosition.xyz );
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;
const PROJETAR_FIO="vec4 mv = modelViewMatrix * vec4(p,1.0);";
const PROJETAR_FIO_REPOUSO="vec4 mv = viewMatrix * vec4(nordRepouso((modelMatrix * vec4(p,1.0)).xyz),1.0);";

/**
 * Liga o movimento de repouso em todas as malhas do avatar (pele, roupa, olhos, cabelo,
 * acessórios), com a mesma função: as camadas nunca se separam. Custa só GPU; a sombra
 * projetada fica parada (os deslocamentos são de milímetros).
 */
export function ligarRepousoAvatar(raiz:T.Object3D){
  const tempo={value:0},forca={value:1};
  const fios:T.ShaderMaterial[]=[];
  const vistos=new Set<T.Material>();
  raiz.traverse(o=>{
    const malha=o as T.Mesh;
    if(!malha.isMesh)return;
    for(const m of Array.isArray(malha.material)?malha.material:[malha.material]){
      if(vistos.has(m))continue;
      vistos.add(m);
      const anterior=m.onBeforeCompile.bind(m), chave=m.customProgramCacheKey.bind(m);
      const shader=(m as T.ShaderMaterial).isShaderMaterial?m as T.ShaderMaterial:null;
      if(shader&&!shader.vertexShader.includes(PROJETAR_FIO))continue;
      if(shader?.uniforms?.tempo)fios.push(shader);
      m.onBeforeCompile=(s,r)=>{
        anterior(s,r);
        s.uniforms.nordTempo=tempo;s.uniforms.nordForca=forca;
        if(shader){
          s.vertexShader=GLSL_REPOUSO+s.vertexShader.replace(PROJETAR_FIO,PROJETAR_FIO_REPOUSO);
        }else{
          s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+GLSL_REPOUSO)
            .replace(PROJETAR_PADRAO,PROJETAR_REPOUSO);
        }
      };
      m.customProgramCacheKey=()=>chave()+"|nord-repouso-v1";
      m.needsUpdate=true;
    }
  });
  let ultimo=0;
  return {
    /** t em segundos. intensidade 0 congela na pose de repouso. */
    atualizar(t:number,intensidade=1){
      tempo.value=t;forca.value=intensidade;
      const dt=Math.min(.05,Math.max(0,t-ultimo));ultimo=t;
      for(const f of fios){f.uniforms.tempo.value+=dt;f.uniforms.intensidade.value=.55*intensidade;}
    },
  };
}
