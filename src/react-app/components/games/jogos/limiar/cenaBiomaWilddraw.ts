import * as T from "three";
import { acasoWilddraw } from "./biomaProceduralWilddraw.ts";
import { coordenadaIlha, gerarTerrenoWilddraw, percursoLigacao, pontoIlha } from "./terrenoWilddraw.ts";

type Ancoragem = readonly [x:number,z:number,raio:number];
// Pontos de montagem na maquete-fonte (glTF: +Y para cima). Cada marco mantém as suas peças juntas.
const PONTOS: Record<string,readonly Ancoragem[]> = {
  "jardim":[[0.63,-0.51,1.35],[-2.29,-0.68,0.95],[2.31,-0.75,0.91]],
  "geada":[[0,-0.94,2.4],[-2.47,1.49,0.68],[2.33,1.39,0.7]],
  "eclipse":[[0.05,-0.76,1.69],[-2.12,-1.25,0.77],[2.36,-0.66,0.73]],
  "brejo-sinos":[[-1.52,-0.68,0.79],[1.38,-1.16,0.72],[-0.48,0.55,0.63]],
  "costa-afundada":[[-1.38,0.24,1.94],[2.2,1.35,0.75],[-0.07,-1.57,0.75]],
  "mina-ambar":[[-0.73,-0.89,1.32],[0.46,1.35,0.63],[1.78,-1.02,0.72]],
  "desfiladeiro-sal":[[0,-0.81,2.01],[-1.48,0.43,0.73],[1.21,0.66,0.72]],
  "forja-submersa":[[-1.69,-0.66,1.4],[1.7,-1.07,0.83],[0.1,1.07,0.66]],
  "picos-vidro":[[-1.91,-1,1.06],[1.92,-1.04,0.94],[0.64,1.41,0.98]],
  "deserto-cinza":[[-1.26,-0.89,1.02],[1.82,0.38,0.63],[-0.02,1.29,0.71]],
  "falesias-cobre":[[1.77,0.39,1.12],[-1.8,1.33,0.95],[-2.15,-0.03,0.75]],
  "biblioteca-viva":[[0,-1.37,2.18],[-0.71,0.41,0.6],[0.85,0.54,0.65]],
  "campo-esporos":[[-2.12,-0.71,1.02],[-0.95,-1.49,0.82],[0.5,-1.35,1.02],[1.91,-0.55,1.02],[-2.56,0.58,0.64],[0.91,1.24,0.63]],
  "bosque-invertido":[[-1.08,-0.9,2],[2.01,-0.82,0.85],[-2.61,0.54,0.59]],
  "bastilha-trovao":[[0,-1,2.51],[-0.78,1.29,0.77],[0.78,1.31,0.76]],
  "recife-madreperola":[[0,-0.52,1.24],[-2.15,-0.32,0.78],[2.25,-0.13,0.96],[-1.5,1.07,0.64]],
  "salao-espelhos":[[-1.91,-0.26,0.45],[-0.89,-1.11,0.45],[0.29,-1.3,0.45],[1.49,-0.97,0.45],[2.19,-0.35,0.45]],
  "pomar-celeste":[[-1.81,-0.83,0.7],[-0.81,-1.54,0.63],[0.31,-1.08,0.64],[1.57,-0.39,0.69],[2.42,0.56,0.7],[-1.68,1.12,0.72]],
  "vale-ossadas":[[0.21,-0.52,2.35],[-2.33,1.13,0.75],[1.94,0.57,0.83]],
  "cratera-rubra":[[-0.38,-0.63,1.75],[2.34,-0.13,0.76],[-2.42,0.42,0.76],[1.34,1.48,0.61]],
};
type Fragmento = {
  grupo:number; centroX:number; centroZ:number; vertices:number[]; peso:number; base:number; topo:number; limites:readonly [number,number,number,number];
};
type Camada = {
  nome:string; material:T.Material; pos:Float32Array; normales:Float32Array; pigmento:Float32Array;
  uv:Float32Array; indice:number[]; pigmentado:boolean; solo:boolean; detalhes:boolean; pedacos:Fragmento[];
};
export type KitBiomaWilddraw = { id:string; camadas:Camada[]; pontos:readonly Ancoragem[] };

class Costura {
  private readonly raiz:Int32Array;
  constructor(n:number){this.raiz=Int32Array.from({length:n},(_,i)=>i);}
  ler(i:number):number{
    for(;i!==this.raiz[i];i=this.raiz[i])this.raiz[i]=this.raiz[this.raiz[i]];
    return i;
  }
  unir(i:number,j:number){const a=this.ler(i),b=this.ler(j);if(a!==b)this.raiz[b]=a;}
}

export function lerKitDoBlender(origem:T.Object3D,id:string):KitBiomaWilddraw{
  const pontos=PONTOS[id]??PONTOS.jardim;
  const camadas:Camada[]=[];
  origem.updateMatrixWorld(true);
  origem.traverse(objeto=>{
    if(!(objeto instanceof T.Mesh)||Array.isArray(objeto.material))return;
    const g=objeto.geometry, poss=g.getAttribute("position");
    if(!poss)return;
    const normal=g.getAttribute("normal"),cor=g.getAttribute("color"),uvs=g.getAttribute("uv");
    const n=poss.count;
    const idx=g.index?Array.from(g.index.array as ArrayLike<number>):Array.from({length:n},(_,i)=>i);
    const pos=new Float32Array(n*3),normales=new Float32Array(n*3),pigmento=new Float32Array(n*3),uv=new Float32Array(n*2);
    const vec=new T.Vector3(),normalWorld=new T.Matrix3().getNormalMatrix(objeto.matrixWorld);
    const solo=/^01(?:[_ .-]|Terrain|Terreno)/i.test(objeto.name);
    const costura=new Costura(n),porPosicao=new Map<string,number>();
    for(let i=0;i<n;i++){
      vec.fromBufferAttribute(poss,i).applyMatrix4(objeto.matrixWorld);
      vec.toArray(pos,i*3);
      if(normal)vec.fromBufferAttribute(normal,i).applyNormalMatrix(normalWorld); else vec.set(0,1,0);
      vec.toArray(normales,i*3);
      if(cor)pigmento.set([cor.getX(i),cor.getY(i),cor.getZ(i)],i*3);else pigmento.set([1,1,1],i*3);
      if(uvs)uv.set([uvs.getX(i),uvs.getY(i)],i*2);
      if(!solo){
        const chave=`${Math.round(pos[i*3]*50000)}:${Math.round(pos[i*3+1]*50000)}:${Math.round(pos[i*3+2]*50000)}`;
        const antes=porPosicao.get(chave);
        if(antes===undefined)porPosicao.set(chave,i);else costura.unir(antes,i);
      }
    }
    const pedacos:Fragmento[]=[];
    if(!solo){
      const componentes=new Map<number,number[]>();
      for(let i=0;i<idx.length;i+=3){costura.unir(idx[i],idx[i+1]);costura.unir(idx[i],idx[i+2]);}
      for(let i=0;i<idx.length;i+=3){
        const k=costura.ler(idx[i]);let c=componentes.get(k);
        if(!c){c=[];componentes.set(k,c);}
        c.push(idx[i],idx[i+1],idx[i+2]);
      }
      for(const vertices of componentes.values()){
        let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity,base=Infinity,topo=-Infinity;
        for(const k of vertices){
          const x=pos[k*3],z=pos[k*3+2];
          x1=Math.min(x1,x);x2=Math.max(x2,x);z1=Math.min(z1,z);z2=Math.max(z2,z);
          base=Math.min(base,pos[k*3+1]);topo=Math.max(topo,pos[k*3+1]);
        }
        const x=(x1+x2)/2,z=(z1+z2)/2,larg=Math.max(x2-x1,z2-z1);
        let grupo=-1,dist=Infinity;
        pontos.forEach(([px,pz,r],i)=>{
          const q=Math.hypot(x-px,z-pz)/r;
          if(q<1.16&&q<dist){grupo=i;dist=q;}
        });
        pedacos.push({grupo,centroX:x,centroZ:z,vertices,peso:larg,base,topo,limites:[x1,x2,z1,z2]});
      }
    }
    camadas.push({nome:objeto.name,material:objeto.material,pos,normales,pigmento,uv,indice:idx,pigmentado:!!cor,solo,detalhes:/^03(?:[_ .-]|Detalhes)/i.test(objeto.name),pedacos});
  });
  return {id,camadas,pontos};
}

/** Usa só as peças do marco principal da maquete, sem chão ou detalhes avulsos. */
export function extrairMarcoDaMaqueteWilddraw(kit:KitBiomaWilddraw,exigirApoio=false){
  const marco=new T.Group();
  const estruturas=kit.camadas.filter(c=>!c.solo&&!c.detalhes);
  const pesos=new Map<number,number>();
  for(const c of estruturas)for(const f of c.pedacos)if(f.grupo>=0&&f.peso>.054){
    pesos.set(f.grupo,(pesos.get(f.grupo)??0)+f.vertices.length);
  }
  const principal=pesos.has(0)?0:[...pesos.keys()].sort((a,b)=>(pesos.get(b)??0)-(pesos.get(a)??0))[0];
  const camadas=principal===undefined?kit.camadas.filter(c=>!c.solo):estruturas;
  const candidato=principal===undefined?camadas.flatMap(c=>c.pedacos.map(f=>({c,f})))
    .filter(({f})=>f.grupo===0&&f.peso>.035):[];
  const pecas=principal===undefined?candidato:camadas.flatMap(c=>
    c.pedacos.filter(f=>f.grupo===principal&&f.peso>.054).map(f=>({c,f})));
  let montadas=pecas;
  if(exigirApoio&&pecas.length>1){
    const piso=Math.min(...pecas.map(({f})=>f.base));
    const integral=new Set(pecas.filter(({f})=>f.base<=piso+.11));
    const frente=[...integral];
    const encosta=(a:Fragmento,b:Fragmento)=>{
      const [ax1,ax2,az1,az2]=a.limites,[bx1,bx2,bz1,bz2]=b.limites,t=.12;
      return ax1<=bx2+t&&bx1<=ax2+t&&az1<=bz2+t&&bz1<=az2+t&&a.base<=b.topo+t&&b.base<=a.topo+t;
    };
    for(let i=0;i<frente.length;i++)for(const outra of pecas){
      if(!integral.has(outra)&&encosta(frente[i].f,outra.f)){integral.add(outra);frente.push(outra);}
    }
    montadas=frente;
  }
  for(const c of camadas){
    const partes=montadas.filter(v=>v.c===c).map(v=>v.f);
    if(!partes.length)continue;
    const p:number[]=[], n:number[]=[], col:number[]=[],uv:number[]=[];
    for(const f of partes)for(const i of f.vertices){
      p.push(c.pos[i*3],c.pos[i*3+1],c.pos[i*3+2]);
      n.push(c.normales[i*3],c.normales[i*3+1],c.normales[i*3+2]);
      col.push(c.pigmento[i*3],c.pigmento[i*3+1],c.pigmento[i*3+2]);
      uv.push(c.uv[i*2],c.uv[i*2+1]);
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));
    g.setAttribute("normal",new T.Float32BufferAttribute(n,3));
    g.setAttribute("color",new T.Float32BufferAttribute(col,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    const material=c.material.clone();material.vertexColors=c.pigmentado;
    marco.add(new T.Mesh(g,material));
  }
  const caixa=new T.Box3().setFromObject(marco);
  if(caixa.isEmpty())return null;
  const meio=caixa.getCenter(new T.Vector3()),t=caixa.getSize(new T.Vector3());
  for(const m of marco.children){m.position.set(-meio.x,-caixa.min.y,-meio.z);}
  return {marco,largura:Math.max(t.x,t.z),altura:t.y};
}

function corSolo(camadas:Camada[]){
  const rgb=new T.Color(0,0,0);
  let n=0;
  for(const c of camadas.filter(m=>m.solo)){
    const material=c.material as T.MeshStandardMaterial, base=material.color??new T.Color(.45,.4,.35);
    for(let i=0;i<c.pos.length;i+=3)if(c.normales[i+1]>.62){
      rgb.r+=base.r*c.pigmento[i];rgb.g+=base.g*c.pigmento[i+1];rgb.b+=base.b*c.pigmento[i+2];n++;
    }
  }
  return n?rgb.multiplyScalar(1/n):new T.Color("#7d7569");
}

function malhaTerreno(result:T.Group,forma:ReturnType<typeof gerarTerrenoWilddraw>,cor:T.Color,semente:number,bioma:string,marcos:{x:number;z:number;raio:number}[]){
  type P=[number,number,number];
  const pos:number[]=[],cores:number[]=[],ale=acasoWilddraw(semente^0x199CFD7);
  const face=(a:P,b:P,c:P,brilho:number,base=cor,cima?:boolean)=>{
    if(cima!==undefined&&((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0)!==cima)[b,c]=[c,b];
    for(const p of [a,b,c]){
      const v=brilho*(.97+.025*Math.sin(p[0]*2.6+p[2]*1.8)+.022*Math.cos(p[2]*4-p[0]));
      pos.push(...p);cores.push(base.r*v,base.g*v,base.b*v);
    }
  };
  const caminhos=forma.ligacoes.flatMap(l=>{
    const percurso=percursoLigacao(forma.ilhas[l.a],forma.ilhas[l.b],l);
    return Array.from({length:21},(_,i)=>percurso(i/20));
  });
  const areia=bioma==="deserto-cinza"||bioma==="desfiladeiro-sal";
  const frio=bioma==="geada"||bioma==="picos-vidro";
  const pedra=cor.clone().lerp(new T.Color(areia?"#a08b70":frio?"#b3d5df":"#72664d"),areia?.22:.40);
  const trilha=cor.clone().lerp(new T.Color(areia?"#c6a484":frio?"#c4dae0":"#b69b70"),.55);
  const manchas=cor.clone().lerp(new T.Color(areia?"#c6aa83":frio?"#8eabb5":"#58613c"),.28);
  const n=64,m=13;
  for(const ilha of forma.ilhas){
    const ring=(j:number,i:number)=>pontoIlha(ilha,(i%n)*2*Math.PI/n,j/m);
    // As trilhas são pintadas no próprio piso: nunca viram fitas ou fragmentos soltos.
    const desembarques=forma.ligacoes.flatMap(l=>{
      const i=forma.ilhas.indexOf(ilha);
      if(l.a!==i&&l.b!==i)return [];
      const p=percursoLigacao(forma.ilhas[l.a],forma.ilhas[l.b],l)(l.a===i?0:1);
      return [coordenadaIlha(ilha,p[0],p[2]).a];
    });
    const piso=(x:number,z:number)=>{
      const {a,t}=coordenadaIlha(ilha,x,z);
      const raio=forma.tipo===3?.51+.10*Math.sin(a*2+ilha.fase):.30;
      const pertoTrilha=Math.min(Math.abs(t-raio)*Math.min(ilha.rx,ilha.rz)*1.4,
        ...desembarques.map(b=>Math.abs(Math.sin((a-b)/2))*.85+Math.max(0,.40-t)*.8));
      const clareira=t<.36&&forma.tipo!==3;
      const textura=Math.sin(x*2.8+z*1.4)*.5+Math.cos(z*3.6-x*.66+ilha.fase)*.5;
      return cor.clone().lerp(manchas,.36+textura*.33).lerp(trilha,Math.max(clareira?.24:0,(.46-pertoTrilha)*1.55+textura*.13));
    };
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i+1),d=ring(j+1,i);
      const luz=.95+ale()*.095,tom=piso((a[0]+b[0]+c[0]+d[0])/4,(a[2]+b[2]+c[2]+d[2])/4);
      if(j>0)face(a,b,c,luz,tom,true);
      face(a,c,d,luz+.015,tom,true);
    }
    // A borda também é modelada; as camadas de rocha não seguem um corte plano.
    const perfil=(i:number,j:number):P=>{
      const a=(i%n)*2*Math.PI/n,p=ring(m,i);
      const ruido=.51+.27*Math.sin(a*11+ilha.fase)+.16*Math.cos(a*17-ilha.fase);
      const k=[1,1.015+ruido*.03,.94+ruido*.06,.82+ruido*.10][j];
      return [ilha.x+(p[0]-ilha.x)*k,p[1]-ilha.escarpa*[0,.25,.65+ruido*.13,1+ruido*.22][j],ilha.z+(p[2]-ilha.z)*k];
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<3;j++){
        const a=perfil(i,j),b=perfil(i+1,j),c=perfil(i+1,j+1),d=perfil(i,j+1);
        const claridade=[.84,.70,.59][j]*(.88+ale()*.23);
        face(a,b,c,claridade,j===0?cor:pedra);face(a,c,d,claridade*.91,j===0?cor:pedra);
      }
      face(perfil(i,3),perfil(i+1,3),[ilha.x,ilha.y-ilha.escarpa*.91,ilha.z],.52,pedra,false);
    }
  }
  // Material em grupos: pedras maiores junto às cristas e fragmentos menores ao redor.
  // A forma, o veio, a escala e a posição de cada pedra são novos a cada semente.
  for(const ilha of forma.ilhas)for(let grupo=0;grupo<(forma.ilhas.length===1?15:8);grupo++){
    const theta=ale()*2*Math.PI, raio=.36+ale()*.54;
    const passo=.12+ale()*.16;
    const grande=grupo%4===0;
    for(let i=0;i<(grande?6:3);i++){
      const [x,y,z]=pontoIlha(ilha,theta+(ale()-.5)*.45,Math.min(.96,raio+(ale()-.5)*.22));
      if(marcos.some(k=>Math.hypot(x-k.x,z-k.z)<k.raio)||caminhos.some(k=>Math.hypot(x-k[0],z-k[2])<.45))continue;
      const rx=passo*(i===0&&grande?1.7:.32+ale()*.64),rz=rx*(.45+ale()*.61),h=rx*(frio?1.45:areia?.54:.84);
      const az=ale()*2*Math.PI;
      const lote=Array.from({length:6},(_,k)=>{
        const a=az+k*Math.PI/3+(ale()-.5)*.25,s=.75+ale()*.31;
        return [Math.cos(a)*rx*s,Math.sin(a)*rz*s,ale()] as const;
      });
      const base=lote.map(([px,pz])=>coordenadaIlha(ilha,x+px,z+pz));
      if(base.some(p=>p.t>.985))continue;
      const topo:P=[x+(ale()-.5)*rx*.64,y+h,z+(ale()-.5)*rz*.60];
      for(let j=0;j<6;j++){
        const [px,pz,pxy]=lote[j],[qx,qz,qxy]=lote[(j+1)%6];
        const x1=base[j],x2=base[(j+1)%6];
        const a:P=[x+px,pontoIlha(ilha,x1.a,x1.t)[1]-.025,z+pz];
        const b:P=[x+qx,pontoIlha(ilha,x2.a,x2.t)[1]-.025,z+qz];
        const c:P=[x+qx*.72,y+h*(.35+.25*qxy),z+qz*.72],d:P=[x+px*.72,y+h*(.35+.25*pxy),z+pz*.72];
        face(a,c,b,.68+ale()*.15,pedra);face(a,d,c,.72+ale()*.15,pedra);face(d,c,topo,.96+ale()*.22,pedra,true);
      }
    }
  }
  for(const l of forma.ligacoes){
    const caminho=percursoLigacao(forma.ilhas[l.a],forma.ilhas[l.b],l);
    const madeira=l.rotulo==="passarela";
    const tom=madeira?new T.Color("#887156").lerp(cor,.27):cor.clone().lerp(new T.Color("#a5937a"),.19);
    const n=Math.ceil(Math.hypot(caminho(1)[0]-caminho(0)[0],caminho(1)[2]-caminho(0)[2])/.16);
    for(let i=0;i<n;i++){
      const largura=(t:number)=>l.largura/2*(madeira?1:.88+.12*Math.cos(t*2*Math.PI));
      const a=caminho(i/n,-largura(i/n)),b=caminho(i/n,largura(i/n));
      const c=caminho((i+1)/n,largura((i+1)/n)),d=caminho((i+1)/n,-largura((i+1)/n));
      const baixo=(p:P):P=>[p[0],p[1]-(madeira?.085:forma.tipo===0?.30:.19),p[2]];
      const tomTrilho=madeira?.91+ale()*.19:.96+Math.sin(i*.64)*.045;
      face(a,b,c,tomTrilho,tom,true);face(a,c,d,tomTrilho,tom,true);
      face(a,d,baixo(d),.61,tom);face(a,baixo(d),baixo(a),.61,tom);
      face(c,b,baixo(b),.60,tom);face(c,baixo(b),baixo(c),.60,tom);
      face(baixo(a),baixo(c),baixo(b),.53,tom,false);face(baixo(a),baixo(d),baixo(c),.53,tom,false);
      if(i===0||i===n-1){
        const p=i===0?a:c,q=i===0?b:d;
        face(p,q,baixo(q),.65,tom);face(p,baixo(q),baixo(p),.65,tom);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(cores,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  const malha=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}));
  malha.name="Terreno procedural e travessias";malha.castShadow=malha.receiveShadow=true;result.add(malha);
}

// Também desenha o chão no primeiro quadro da partida, enquanto o kit 3D carrega.
export function montarChaoWilddraw(id:string,semente:number,cor:string,reserva?:{x:number;z:number;raio:number}){
  const grupo=new T.Group();
  malhaTerreno(grupo,gerarTerrenoWilddraw(semente,id),new T.Color(cor),semente,id,reserva?[reserva]:[]);
  return grupo;
}

export function montarComPecasDoBlender(kit:KitBiomaWilddraw,semente:number){
  const result=new T.Group(),r=acasoWilddraw(semente^0x52EEF3A7),forma=gerarTerrenoWilddraw(semente,kit.id);
  const {ilhas,ligacoes}=forma;
  result.name="Composição "+(forma.tipo+1)+" · "+ilhas.length+(ilhas.length===1?" região":" regiões");
  result.userData.regioes=ilhas.length;result.userData.travessias=ligacoes.length;
  const terreno=kit.camadas.filter(c=>c.solo);
  // O terreno da referência só mede a altura em que cada peça foi originalmente assentada.
  function nivelFonte(x:number,z:number){
    let topo=-Infinity;
    for(const {pos,indice} of terreno)for(let i=0;i<indice.length;i+=3){
      const a=indice[i]*3,b=indice[i+1]*3,c=indice[i+2]*3;
      const dx=pos[b]-pos[a],dz=pos[b+2]-pos[a+2],ex=pos[c]-pos[a],ez=pos[c+2]-pos[a+2],det=dx*ez-dz*ex;
      if(Math.abs(det)<.0005)continue;
      const px=x-pos[a],pz=z-pos[a+2],u=(px*ez-pz*ex)/det,v=(dx*pz-dz*px)/det;
      if(u<-.001||v<-.001||u+v>1.001)continue;
      const h=pos[a+1]+u*(pos[b+1]-pos[a+1])+v*(pos[c+1]-pos[a+1]);
      if(h<=.68&&h>topo)topo=h;
    }
    return Number.isFinite(topo)?topo:.06;
  }

  // No Jardim, a maquete é exportada em camadas de materiais, não em objetos completos.
  // Reunir troncos/copas e alvenaria/musgo ANTES de mover: um fragmento nunca
  // pode trocar de ilha independentemente do objeto que o sustenta.
  const jardim=kit.id==="jardim", geada=kit.id==="geada";
  const partesDoJardim=new Map<Fragmento,number>();
  const descartarNoJardim=new Set<Fragmento>();
  const arvores=jardim?kit.camadas.find(c=>/^03/.test(c.nome))?.pedacos
    .filter(p=>p.base<.29&&p.topo-p.base>1)??[]:[];
  const distancia=(a:Fragmento,b:Fragmento)=>{
    const [a1,a2,a3,a4]=a.limites,[b1,b2,b3,b4]=b.limites;
    return Math.hypot(Math.max(0,a1-b2,b1-a2),Math.max(0,a3-b4,b3-a4),Math.max(0,a.base-b.topo,b.base-a.topo));
  };
  if(jardim){
    const alvenaria=kit.camadas.find(c=>/^02/.test(c.nome))?.pedacos??[];
    const candidata=alvenaria.filter(p=>p.centroX>-.80&&p.centroX<1.95&&p.centroZ>-2.02&&p.centroZ<.95);
    const pilha=candidata.filter(p=>p.peso>1.3&&p.base<.35);
    for(const p of pilha)partesDoJardim.set(p,0);
    for(let i=0;i<pilha.length;i++){
      for(const p of candidata){
        if(!partesDoJardim.has(p)&&distancia(p,pilha[i])<.09){partesDoJardim.set(p,0);pilha.push(p);}
      }
    }
    for(const c of kit.camadas.filter(c=>/^0[34]/.test(c.nome)))for(const p of c.pedacos){
      if(p.base>.28&&p.peso<.33&&pilha.some(b=>distancia(p,b)<.085)){
        partesDoJardim.set(p,0);continue;
      }
      let indice=-1,menor=Infinity;
      arvores.forEach((a,i)=>{
        const d=Math.hypot(p.centroX-a.centroX,p.centroZ-a.centroZ);
        const limite=p.base>.35?1.18:/^03/.test(c.nome)?.70:.39;
        if(d<limite&&d<menor&&p.base<a.topo+.42){menor=d;indice=i;}
      });
      if(indice>=0)partesDoJardim.set(p,indice+1);
    }
    arvores.forEach((tronco,i)=>{
      const candidato=[...partesDoJardim].filter(([,g])=>g===i+1).map(([p])=>p);
      const ligados=new Set([tronco]), fila=[tronco];
      for(let j=0;j<fila.length;j++)for(const parte of candidato){
        if(!ligados.has(parte)&&distancia(fila[j],parte)<.075){
          ligados.add(parte);fila.push(parte);
        }
      }
      for(const parte of candidato)if(!ligados.has(parte)){
        partesDoJardim.delete(parte);
        if(parte.base>.34)descartarNoJardim.add(parte);
      }
    });
  }
  const mina=kit.id==="mina-ambar";
  // A mina foi exportada por material: cada trilho e cada dormente é um fragmento.
  // Mantém o leito inteiro numa área de terra; o desnível é aplicado por seção,
  // nunca deslocando um trilho ou dormente independentemente dos seus vizinhos.
  const ilhaDaMina=ilhas[0];
  const centroMina=pontoIlha(ilhaDaMina,0,0);
  const anguloMina=ilhaDaMina.giro-Math.PI/2;
  const cosMina=Math.cos(anguloMina),sinMina=Math.sin(anguloMina);
  let larguraMina=Math.min(.93,ilhaDaMina.rx/2.44,ilhaDaMina.rz/.98)*.83;
  const ehTrilhoMina=(camada:Camada,p:Fragmento)=>!camada.detalhes&&(p.topo-p.base<.26||p.topo>1);
  if(mina){
    const baseTrilhos=kit.camadas.flatMap(c=>c.pedacos.filter(p=>ehTrilhoMina(c,p)).flatMap(p=>
      p.vertices.map(k=>[c.pos[k*3]-.24,c.pos[k*3+2]-.56] as const)));
    while(baseTrilhos.some(([x,z])=>coordenadaIlha(ilhaDaMina,
      centroMina[0]+(x*cosMina-z*sinMina)*larguraMina,
      centroMina[2]+(x*sinMina+z*cosMina)*larguraMina).t>.92))larguraMina*=.9;
  }
  const alturaSolo=(ilha:typeof ilhaDaMina,x:number,z:number)=>{
    const u=coordenadaIlha(ilha,x,z);
    return pontoIlha(ilha,u.a,Math.min(1,u.t))[1];
  };
  const gruposMina=new Map<Fragmento,{p:Fragmento; base:number; limites:Fragmento["limites"]}>();
  if(mina){
    const decoracoes=kit.camadas.filter(c=>c.detalhes).flatMap(c=>c.pedacos);
    const unidos=new Costura(decoracoes.length);
    decoracoes.forEach((p,i)=>{
      for(let j=0;j<i;j++)if(distancia(p,decoracoes[j])<.065)unidos.unir(i,j);
    });
    const grupos=new Map<number,Fragmento[]>();
    decoracoes.forEach((p,i)=>{
      const id=unidos.ler(i),lista=grupos.get(id)??[];
      lista.push(p);grupos.set(id,lista);
    });
    for(const g of grupos.values()){
      const p=g.reduce((menor,outro)=>outro.base<menor.base?outro:menor);
      const limites=[
        Math.min(...g.map(x=>x.limites[0])),Math.max(...g.map(x=>x.limites[1])),
        Math.min(...g.map(x=>x.limites[2])),Math.max(...g.map(x=>x.limites[3])),
      ] as const;
      const montagem={p,base:p.base,limites};
      g.forEach(fragmento=>gruposMina.set(fragmento,montagem));
    }
  }
  const pontos=jardim?[[.65,-.45,1.5] as const,...arvores.map(p=>[p.centroX,p.centroZ,.95] as const)]:kit.pontos;
  const arranjo=pontos.map(([x,z,raio],i)=>{
    const ilha=ilhas[i%ilhas.length],fase=ilha.fase+i*2.399963;
    const tam=Math.min(ilha.rx,ilha.rz);
    const raioAlvo=ilhas.length===1?.35+r()*.22:i<ilhas.length?.17+r()*.14:.49+r()*.15;
    const alvo=pontoIlha(ilha,fase,geada&&i===0?(ilhas.length===1?.17:.04):raioAlvo);
    const esc=Math.min(.94,.75+r()*.23,(tam*.67+.18)/raio);
    const giro=(r()-.5)*2.45;
    if(!jardim)return {x,z,y:nivelFonte(x,z),alvo,ilha,giro,esc,raio};
    const apoios=[...partesDoJardim].filter(([p,g])=>g===i&&p.base<=nivelFonte(p.centroX,p.centroZ)+.14);
    // Mantém a escala da peça inteira e reserva margem para suas bases.
    const a=pontoIlha(ilha,fase,ilhas.length===1?(i===0?.22:.51):i<ilhas.length?.10:.32);
    const escala=Math.min(esc,tam*(i===0?.58:.47)/raio);
    const c=Math.cos(giro),s=Math.sin(giro);
    let altura=a[1];
    for(const [p] of apoios){
      const dx=(p.centroX-x)*escala,dz=(p.centroZ-z)*escala;
      const uv=coordenadaIlha(ilha,a[0]+dx*c-dz*s,a[2]+dx*s+dz*c);
      const chao=pontoIlha(ilha,uv.a,Math.min(1,uv.t))[1];
      altura=Math.min(altura,chao-(p.base-nivelFonte(x,z))*escala+.018);
    }
    return {x,z,y:nivelFonte(x,z),alvo:[a[0],altura,a[2]] as const,ilha,giro,esc:escala,raio};
  });
  malhaTerreno(result,forma,corSolo(kit.camadas),semente,kit.id,
    arranjo.map(m=>({x:m.alvo[0],z:m.alvo[2],raio:m.raio*m.esc*.68})));
  const caminhos=ligacoes.map(l=>percursoLigacao(ilhas[l.a],ilhas[l.b],l));
  function acento(recuo=0){
    let candidato:[number,number,number]=pontoIlha(ilhas[0],0,0);
    for(let tent=0;tent<9;tent++){
      const ilha=ilhas[Math.floor(r()*ilhas.length)];
      candidato=pontoIlha(ilha,r()*2*Math.PI,.24+r()*(.64-recuo));
      const [x,,z]=candidato;
      const marco=arranjo.some(m=>Math.hypot(x-m.alvo[0],z-m.alvo[2])<m.raio*m.esc*.75);
      const naPonte=caminhos.some(rota=>Array.from({length:8},(_,i)=>rota(i/7))
        .some(q=>Math.hypot(x-q[0],z-q[2])<.35));
      if(!marco&&!naPonte)return candidato;
    }
    return candidato;
  }
  const minaMontada=new Map<Fragmento,readonly [number,number,number,number,number,number,number]>();
  for(const camada of kit.camadas){
    if(camada.solo)continue;
    const ps:number[]=[],ns:number[]=[],cs:number[]=[],uv:number[]=[];
    const {pos,normales,pigmento}=camada;
    for(const pedaco of camada.pedacos){
      const {grupo,centroX,centroZ,vertices,peso,base,topo}=pedaco;
      const cobre=kit.id==="falesias-cobre";
      const torre=cobre&&centroX>.91&&centroX<2.57&&centroZ>-.03&&centroZ<1.04;
      // As antigas tábuas ligavam terraços da maquete. As travessias novas já têm seu próprio piso.
      if(cobre&&!camada.detalhes&&!torre&&topo-base<.14&&peso>.13)continue;
      let conjunto=cobre?(torre?arranjo[0]:undefined):arranjo[grupo];
      if(cobre&&camada.detalhes&&base<1.82)conjunto=undefined;
      if(jardim){
        const montagem=partesDoJardim.get(pedaco);
        // Fragmentos sem apoio na fonte não viram enfeites soltos no cenário.
        if(descartarNoJardim.has(pedaco))continue;
        if(montagem===undefined&&(base>nivelFonte(centroX,centroZ)+.21||
          (/^02/.test(camada.nome)&&peso>.34&&topo-base<.11)))continue;
        conjunto=montagem===undefined?undefined:arranjo[montagem];
      }
      // Caixilhos, cobertura e painéis da estufa precisam da mesma transformação.
      if(geada&&grupo===0&&centroZ<.80)conjunto=arranjo[0];
      if(conjunto&&!jardim&&!(geada&&conjunto===arranjo[0])){
        const x=(centroX-conjunto.x)*conjunto.esc,z=(centroZ-conjunto.z)*conjunto.esc;
        const c=Math.cos(conjunto.giro),s=Math.sin(conjunto.giro);
        const bx=conjunto.alvo[0]+x*c-z*s,bz=conjunto.alvo[2]+x*s+z*c;
        if(!torre&&coordenadaIlha(conjunto.ilha,bx,bz).t>.95)conjunto=undefined;
      }
      // Todos os componentes de detalhe da mina recebem o apoio do seu grupo
      // (corpo + ponta do cristal), inclusive os que estavam sobre rocha na maquete.
      const trilhoMina=mina&&ehTrilhoMina(camada,pedaco);
      const grupoMina=gruposMina.get(pedaco);
      let assentoMina:readonly [number,number,number,number,number,number,number]|undefined;
      if(mina&&!trilhoMina){
        const raiz=grupoMina?.p??pedaco;
        assentoMina=minaMontada.get(raiz);
        if(!assentoMina){
          const [x1,x2,z1,z2]=grupoMina?.limites??pedaco.limites;
          const x=(x1+x2)/2,z=(z1+z2)/2,raio=Math.hypot(x2-x1,z2-z1)/2;
          const area=conjunto?.ilha??ilhas[Math.floor(r()*ilhas.length)];
          const giro=conjunto?.giro??r()*2*Math.PI;
          const escala=Math.min(conjunto?.esc??.73,Math.min(area.rx,area.rz)*.34/Math.max(.10,raio));
          const c=Math.cos(giro),s=Math.sin(giro);
          const dx=conjunto?(x-conjunto.x)*escala:0,dz=conjunto?(z-conjunto.z)*escala:0;
          const preferido=conjunto?[conjunto.alvo[0]+dx*c-dz*s,conjunto.alvo[2]+dx*s+dz*c]:null;
          const cabe=(x:number,z:number)=>coordenadaIlha(area,x,z).t+raio*escala/Math.min(area.rx,area.rz)<.88;
          const a=pontoIlha(area,r()*2*Math.PI,.29+r()*.28);
          const bx=preferido&&cabe(preferido[0],preferido[1])?preferido[0]:a[0];
          const bz=preferido&&cabe(preferido[0],preferido[1])?preferido[1]:a[2];
          const y=alturaSolo(area,bx,bz)-
            // Reserva margem para a pequena diferença entre o piso analítico e a malha.
            .034-(grupoMina?.base??base)*escala;
          assentoMina=[x,z,bx,bz,y,giro,escala];
          // Ponta e corpo compartilham posição, rotação e escala.
          minaMontada.set(raiz,assentoMina);
        }
      }
      const ax=conjunto?.x??centroX,az=conjunto?.z??centroZ;
      // Partes de uma estrutura mantêm os encaixes. Objetos soltos assentam pela base da própria peça.
      const ay=conjunto ? (torre?.12:conjunto.y) : base+.018;
      const alvo=conjunto?.alvo??acento(jardim?.21:0),g=conjunto?.giro??r()*2*Math.PI;
      const esc=trilhoMina?larguraMina:assentoMina?.[6]??conjunto?.esc??Math.min(.85,.62+r()*.22,.77/Math.max(.18,peso));
      const c=trilhoMina?cosMina:Math.cos(assentoMina?.[5]??g),s=trilhoMina?sinMina:Math.sin(assentoMina?.[5]??g);
      for(const k of vertices){
        const sx=pos[k*3],sz=pos[k*3+2];
        const x=(sx-(trilhoMina?.24:assentoMina?.[0]??ax))*esc,z=(sz-(trilhoMina?.56:assentoMina?.[1]??az))*esc;
        const bx=(trilhoMina?centroMina[0]:assentoMina?.[2]??alvo[0])+x*c-z*s;
        const bz=(trilhoMina?centroMina[2]:assentoMina?.[3]??alvo[2])+x*s+z*c;
        let by=(assentoMina?.[4]??alvo[1])+(pos[k*3+1]-(assentoMina?0:ay))*esc;
        if(trilhoMina){
          const baseTrilho=sz<=-.72?.20:sz>=1.29?.169-(sz-1.29)*.047:.22-(sz+.78)*.024;
          by=alturaSolo(ilhaDaMina,bx,bz)+(pos[k*3+1]-baseTrilho)*esc-.030;
        }
        ps.push(bx,by,bz);
        ns.push(normales[k*3]*c-normales[k*3+2]*s,normales[k*3+1],normales[k*3]*s+normales[k*3+2]*c);
        cs.push(pigmento[k*3],pigmento[k*3+1],pigmento[k*3+2]);uv.push(camada.uv[k*2],camada.uv[k*2+1]);
      }
    }
    if(!ps.length)continue;
    const geom=new T.BufferGeometry();
    geom.setAttribute("position",new T.Float32BufferAttribute(ps,3));geom.setAttribute("normal",new T.Float32BufferAttribute(ns,3));
    if(camada.pigmentado)geom.setAttribute("color",new T.Float32BufferAttribute(cs,3));
    geom.setAttribute("uv",new T.Float32BufferAttribute(uv,2));geom.computeBoundingSphere();
    const mesh=new T.Mesh(geom,camada.material.clone());mesh.castShadow=mesh.receiveShadow=true;result.add(mesh);
  }
  return result;
}
