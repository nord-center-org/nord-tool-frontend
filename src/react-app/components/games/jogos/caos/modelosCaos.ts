import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { chanfroPredioCaos } from "./luzCaos.ts";
import { MovimentoCarroCaos } from "./animacaoCarroCaos.ts";

export type TipoCarroCaos = "rua" | "policia" | "sucata";
export type SecaoCaos = readonly [x: number, largura: number, baixo: number, ombro: number, topo: number, larguraTopo: number];

/** Loft original em seis faces longitudinais, com vértices próprios de capô, para-lamas e cabine. */
export function loftCaos(secoes: readonly SecaoCaos[]) {
  const pos: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i < secoes.length; i++) {
    const [x, w, b, o, t, wt] = secoes[i];
    const anel = [[b,-w*.72],[b,w*.72],[o,w],[t,wt],[t,-wt],[o,-w]];
    for (let k = 0; k <= 6; k++) {
      const [y,z] = anel[k % 6]; pos.push(x,y,z); uv.push(i/(secoes.length-1), k/6);
    }
  }
  for (let i = 0; i+1 < secoes.length; i++) for (let k = 0; k < 6; k++) {
    const a=i*7+k,b=a+7; indices.push(a,b,b+1,a,b+1,a+1);
  }
  // Tampas da frente/traseira separadas para não deformar as normais dos painéis.
  for (const lado of [0,secoes.length-1]) {
    const ini=pos.length/3;
    const [x,w,b,o,t,wt]=secoes[lado];
    for (const [y,z] of [[b,-w*.72],[b,w*.72],[o,w],[t,wt],[t,-wt],[o,-w]]) { pos.push(x,y,z); uv.push((z/w+1)/2,y/1.5); }
    for (let k=1;k<5;k++) indices.push(...(lado===0?[ini,ini+k,ini+k+1]:[ini,ini+k+1,ini+k]));
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();return g;
}

const CARROCERIAS: Record<TipoCarroCaos, readonly SecaoCaos[]> = {
  rua: [[-1.23,.48,.34,.53,.62,.40],[-1.04,.71,.23,.61,.73,.61],[-.74,.78,.22,.67,.77,.62],[-.12,.72,.24,.64,.75,.58],[.50,.74,.23,.61,.68,.57],[.86,.78,.23,.57,.64,.63],[1.22,.54,.32,.46,.54,.42]],
  policia: [[-1.24,.55,.31,.55,.69,.47],[-1.03,.76,.24,.65,.77,.65],[-.70,.78,.23,.71,.82,.64],[.05,.75,.24,.71,.82,.64],[.7,.77,.24,.63,.73,.62],[1.19,.59,.31,.54,.61,.48]],
  sucata: [[-1.17,.49,.26,.51,.63,.4],[-.86,.73,.22,.64,.72,.57],[-.35,.71,.22,.61,.73,.54],[.22,.76,.23,.7,.77,.55],[.86,.72,.25,.59,.65,.56],[1.16,.50,.29,.44,.52,.39]],
};
const CABINES: Record<TipoCarroCaos, readonly SecaoCaos[]> = {
  rua: [[-.62,.45,.71,.75,.78,.39],[-.40,.47,.73,1.08,1.17,.40],[.05,.43,.75,1.05,1.14,.38],[.48,.36,.66,.75,.78,.31]],
  policia: [[-.80,.44,.72,.78,.81,.40],[-.52,.51,.79,1.16,1.27,.43],[.14,.49,.79,1.16,1.27,.42],[.62,.38,.71,.79,.82,.30]],
  sucata: [[-.61,.42,.67,.76,.80,.34],[-.31,.45,.74,1.02,1.11,.31],[.15,.42,.72,1.03,1.12,.34],[.47,.34,.64,.74,.78,.29]],
};
export const geometriaCarroCaos = (tipo:TipoCarroCaos) => ({corpo:loftCaos(CARROCERIAS[tipo]),cabine:loftCaos(CABINES[tipo])});

function montarPares(geo: T.BufferGeometry, pontos: readonly (readonly [number,number,number])[]) {
  const partes=pontos.map(([x,y,z])=>geo.clone().translate(x,y,z));
  const m=mergeGeometries(partes,false); partes.forEach(p=>p.dispose()); geo.dispose();
  if(!m) throw Error("malha Caos incompatível"); return m;
}

/** Cinco famílias de peças; uma malha compartilhada por tipo, sem alterar hitbox. */
export function criarModelosCarroCaos(vidro:T.Material, metal:T.Material) {
  const recursos:{dispose():void}[]=[];
  const guardar=<V extends {dispose():void}>(v:V)=>{recursos.push(v);return v;};
  const malhas=Object.fromEntries((["rua","policia","sucata"] as const).map(tipo=>{
    const m=geometriaCarroCaos(tipo);guardar(m.corpo);guardar(m.cabine);return [tipo,m];
  })) as Record<TipoCarroCaos,ReturnType<typeof geometriaCarroCaos>>;
  // Pneus e aros partilham uma só geometria por material; quatro matrizes por carro.
  const pneu=guardar(new T.LatheGeometry([new T.Vector2(.22,-.105),new T.Vector2(.29,-.10),new T.Vector2(.325,-.07),new T.Vector2(.325,.07),new T.Vector2(.29,.10),new T.Vector2(.22,.105)],14).rotateX(Math.PI/2));
  const pecas:T.BufferGeometry[]=[new T.CylinderGeometry(.075,.075,.23,12).rotateX(Math.PI/2)];
  for(const lado of [-1,1])pecas.push(new T.TorusGeometry(.185,.024,5,14).translate(0,0,lado*.115));
  for(let i=0;i<5;i++)pecas.push(new T.BoxGeometry(.13,.035,.23).translate(.117,0,0).rotateZ(i*Math.PI*2/5));
  const aro=mergeGeometries(pecas,false);pecas.forEach(g=>g.dispose());
  if(!aro)throw Error("aro Caos incompatível");const aros=guardar(aro);
  const farois=guardar(montarPares(new T.BoxGeometry(.035,.13,.25),[[1.214,.47,-.28],[1.214,.47,.28]]));
  const lanternas=guardar(montarPares(new T.BoxGeometry(.035,.10,.20),[[-1.225,.49,-.30],[-1.225,.49,.30]]));
  const borracha=guardar(new T.MeshStandardMaterial({color:"#121820",roughness:.89}));
  const luzFrente=guardar(new T.MeshBasicMaterial({color:"#f7edc7"}));
  const luzTras=guardar(new T.MeshBasicMaterial({color:"#e73340"}));
  type Pose={pos:T.Vector3;rot:T.Quaternion};
  const ativos=new Map<T.Group,{mov:MovimentoCarroCaos;pneus:T.InstancedMesh;aros:T.InstancedMesh;bases:Map<T.Object3D,Pose>}>();
  const descartar=(g:T.Group)=>{const m=ativos.get(g);if(m){m.pneus.dispose();m.aros.dispose();ativos.delete(g);}};
  function pose(g:T.Group,m:NonNullable<ReturnType<typeof ativos.get>>){
    m.mov.matrizRodas(m.pneus,m.aros);
    const rot=new T.Quaternion().setFromEuler(new T.Euler(m.mov.inclinacao,0,m.mov.arfagem)),pivo=new T.Vector3(0,.34,0);
    for(const o of g.children){
      if(o===m.pneus||o===m.aros)continue;
      let base=m.bases.get(o);if(!base){base={pos:o.position.clone(),rot:o.quaternion.clone()};m.bases.set(o,base);}
      o.position.copy(base.pos).sub(pivo).applyQuaternion(rot).add(pivo);o.position.y+=m.mov.altura;
      o.quaternion.copy(rot).multiply(base.rot);
    }
  }
  return { criar(tipo:TipoCarroCaos,pintura:T.Material){
    const g=new T.Group(),a=malhas[tipo],pneus=new T.InstancedMesh(pneu,borracha,4),rodas=new T.InstancedMesh(aros,metal,4);
    pneus.instanceMatrix.setUsage(T.DynamicDrawUsage);rodas.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(const [geo,mat] of [[a.corpo,pintura],[a.cabine,vidro],[pneu,borracha],[aros,metal],[farois,luzFrente],[lanternas,luzTras]] as const){
      const m=geo===pneu?pneus:geo===aros?rodas:new T.Mesh(geo,mat);m.castShadow=geo===a.corpo||geo===pneu;m.receiveShadow=true;
      if(geo===farois)m.position.x=CARROCERIAS[tipo].at(-1)![0]-1.214+.006;
      if(geo===lanternas)m.position.x=CARROCERIAS[tipo][0][0]+1.225-.006;
      g.add(m);
    }
    // Bounding boxes abrangem a esterçagem e a rotação; quatro instâncias por carro.
    pneus.boundingSphere=new T.Sphere(new T.Vector3(0,.31,0),1.6);
    rodas.boundingSphere=pneus.boundingSphere.clone();
    const m={mov:new MovimentoCarroCaos(),pneus,aros:rodas,bases:new Map<T.Object3D,Pose>()};
    ativos.set(g,m);pose(g,m);return g;
  }, animar(g:T.Group,ang:number,vel:number,dt:number,derrapa:boolean,ativo:boolean,menosMovimento=false){
    const m=ativos.get(g);if(m){m.mov.atualizar(ang,vel,dt,derrapa,ativo,menosMovimento);pose(g,m);}
  }, reiniciar(g:T.Group){const m=ativos.get(g);if(m){m.mov.reiniciar();pose(g,m);}},
  descartar, destruir(){for(const g of ativos.keys())descartar(g);recursos.forEach(r=>r.dispose());} };
}
/** Prédio com quinas chanfradas, fachada inteira ainda coincide com as faces de colisão. */
export function geometriaPredioCaos(forma: 0|1|2) {
  const ch = chanfroPredioCaos(forma), s=new T.Shape();
  s.moveTo(-.5+ch,-.5);s.lineTo(.5-ch,-.5);s.lineTo(.5,-.5+ch);s.lineTo(.5,.5-ch);
  s.lineTo(.5-ch,.5);s.lineTo(-.5+ch,.5);s.lineTo(-.5,.5-ch);s.lineTo(-.5,-.5+ch);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,steps:1,curveSegments:1}).rotateX(-Math.PI/2).translate(0,-.5,0);
  g.computeBoundingBox();return g;
}

/** Dossel moldado em perfil contínuo, sem cones soltos ou folhas flutuantes. */
export function geometriaCopaCaos(tipo:0|1|2) {
  const perfis = [
    [[.07,0],[.44,.22],[.86,.8],[.98,1.35],[.84,1.9],[.35,2.45],[0,2.65]],
    [[.08,0],[.62,.35],[1.01,1.0],[.97,1.55],[.56,2.18],[0,2.50]],
    [[.07,0],[.63,.38],[.54,.92],[.86,1.22],[.45,1.85],[.52,2.0],[0,2.95]],
  ];
  return new T.LatheGeometry(perfis[tipo].map(([r,y])=>new T.Vector2(r,y)),12);
}

/** Fachadas e terraços instanciados por geometria e acabamento, sem ampliar a pegada do prédio. */
export function criarPrediosCaos(predios:readonly {x0:number;x1:number;z0:number;z1:number;altura:number}[], geometria:readonly T.BufferGeometry[], mats:readonly T.Material[], cobertura:T.Material) {
  const grupo=new T.Group(), instancias:T.InstancedMesh[]=[];
  const o=new T.Object3D();
  for(let forma=0;forma<geometria.length;forma++)for(let cor=0;cor<mats.length;cor++){
    const itens=predios.filter((_,i)=>i%geometria.length===forma&&i%mats.length===cor);
    if(!itens.length)continue;
    const m=new T.InstancedMesh(geometria[forma],mats[cor],itens.length);m.castShadow=true;m.receiveShadow=true;
    itens.forEach((p,i)=>{o.position.set((p.x0+p.x1)/2,p.altura/2,(p.z0+p.z1)/2);o.scale.set(p.x1-p.x0,p.altura,p.z1-p.z0);o.updateMatrix();m.setMatrixAt(i,o.matrix);});
    grupo.add(m);instancias.push(m);
  }
  if(predios.length){
    const m=new T.InstancedMesh(geometria[1],cobertura,predios.length);m.castShadow=true;m.receiveShadow=true;
    predios.forEach((p,i)=>{const h=p.altura>16?.65:.3;o.position.set((p.x0+p.x1)/2,p.altura+h/2,(p.z0+p.z1)/2);o.scale.set((p.x1-p.x0)*.82,h,(p.z1-p.z0)*.84);o.updateMatrix();m.setMatrixAt(i,o.matrix);});
    grupo.add(m);instancias.push(m);
  }
  return{grupo,destruir(){instancias.forEach(m=>m.dispose());grupo.clear();}};
}
/** Revestimento de concreto em placas: cor sutil, junta e desgaste, sem RNG nem imagem externa. */
export function pixelsFachadaCaos() {
  const lado=64,rgba=new Uint8Array(lado*lado*4);
  for(let y=0;y<lado;y++)for(let x=0;x<lado;x++){
    const i=(y*lado+x)*4,h=(Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0;
    const junta=x<2||y<2,quebra=x===2||y===2;
    const v=junta?192+(h%8):quebra?239:224+(h%11)-Math.floor(y/16);
    rgba[i]=v;rgba[i+1]=v;rgba[i+2]=v;rgba[i+3]=255;
  }
  return{lado,rgba};
}
export function texturaFachadaCaos(){
  const {lado,rgba}=pixelsFachadaCaos(),t=new T.DataTexture(rgba,lado,lado,T.RGBAFormat);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,7);
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}

/** Avatar fixo ao assento em plano local; celebração fica na tela de resultado. */
export const PILOTO_CAOS = { largura:.32, altura:.36, y:.94, x:-.18 } as const;
/** Microgrão de asfalto com UV em unidades do mundo; não vira manchas do tamanho de uma quadra. */
export function texturaAsfaltoCaos() {
  const lado=64,rgba=new Uint8Array(lado*lado*4);
  for(let y=0;y<lado;y++)for(let x=0;x<lado;x++){
    const h=(Math.imul(x+103,1103515245)^Math.imul(y+41,2654435761))>>>0;
    const v=h%17===0?183:224+(h%28);const i=(y*lado+x)*4;
    rgba[i]=v;rgba[i+1]=v;rgba[i+2]=v;rgba[i+3]=255;
  }
  const t=new T.DataTexture(rgba,lado,lado,T.RGBAFormat);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
export function geometriaPavimentoCaos(largura:number, comprimento:number, centroX=0, centroZ=0) {
  const g=new T.PlaneGeometry(largura,comprimento),uv=g.attributes.uv,p=g.attributes.position;
  // Ao rotacionar -PI/2, local.y vira -Z. As duas ruas amostram o mesmo UV no cruzamento.
  for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+centroX)/4,(p.getY(i)-centroZ)/4);
  uv.needsUpdate=true;return g;
}