import * as T from "three";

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
export type Fragmento = {
  grupo:number; centroX:number; centroZ:number; vertices:number[]; peso:number; base:number; topo:number; limites:readonly [number,number,number,number];
};
export type Camada = {
  nome:string; material:T.Material; pos:Float32Array; normales:Float32Array; pigmento:Float32Array;
  uv:Float32Array; indice:number[]; pigmentado:boolean; solo:boolean; detalhes:boolean; pedacos:Fragmento[];
};
export type KitBiomaWilddraw = { id:string; camadas:Camada[]; pontos:readonly Ancoragem[] };

export class Costura {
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

export function corSolo(camadas:Camada[]){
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
