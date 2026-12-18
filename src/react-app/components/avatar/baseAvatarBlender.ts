import * as T from "three";
import { IDX_BASE_BLENDER, INDICES_PELE_BASE_BLENDER, POS_BASE_BLENDER } from "./dadosBaseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR, CORES_PELE_BASE, type ConfigBaseAvatar } from "./configBaseAvatar.ts";
import { listaTatuagens } from "../../utils/avatarEstudio.ts";
import { detalhesBaseAvatarBlender, deformarExpressoesBaseBlender, encaixarCabeloAvatarBlender } from "./detalhesBaseAvatarBlender.ts";
import { montarRoupasBaseAvatarBlender } from "./roupasBaseAvatarBlender.ts";
import { oclusaoCavidades } from "./oclusaoAvatar.ts";
import { tonsPeleAvatar } from "./peleAvatarRealista.ts";
import { fixarTrama, superficieEstudio } from "./superficieEstudio3d.ts";
import { esqueletoCorpoHumano, gerarCorpoHumanoComEsqueleto, parametrosCorpo } from "./corpoHumano.ts";
import { objetoNaMao } from "./objetosAvatar3d.ts";
import { carregarCorpoHumano as carregarCorpo, corpoHumanoPronto as corpoPronto } from "./corpoHumano.ts";
import { carregarRoupasSimuladas, roupasSimuladasProntas } from "./roupasSimuladas.ts";
/** Corpo e roupas com caimento simulado chegam juntos, num pedaço separado do app. */
export const carregarCorpoHumano = () => Promise.all([carregarCorpo(), carregarRoupasSimuladas()]).then(() => {});
export const corpoHumanoPronto = () => corpoPronto() && roupasSimuladasProntas();

function inteiro16(base64:string, comSinal:boolean) {
  const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
  const data=new DataView(bytes.buffer);
  const numeros=comSinal?new Int16Array(bytes.length/2):new Uint16Array(bytes.length/2);
  for(let i=0;i<numeros.length;i++)numeros[i]=comSinal?data.getInt16(i*2,true):data.getUint16(i*2,true);
  return numeros;
}

let ixOriginal:Uint16Array|undefined;
let peleBase:Float32Array|undefined, referenciaRoupa:Float32Array|undefined;
const suave=T.MathUtils.smoothstep;
const gauss=(v:number,m:number,s:number)=>Math.exp(-(((v-m)/s)**2));

// Manequim sem peças: suaviza só os relevos anatômicos íntimos; mantém a silhueta e nenhuma face é removida.
function suavizarManequim(pos:Float32Array,ix:Uint16Array,ref:Float32Array){
  const vizinhos=Array.from({length:pos.length/3},()=>new Set<number>());
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2];
    vizinhos[a].add(b).add(c);vizinhos[b].add(a).add(c);vizinhos[c].add(a).add(b);
  }
  const afetados:{i:number;w:number}[]=[];
  for(let i=0;i<pos.length/3;i++){
    const x=Math.abs(ref[3*i]),y=ref[3*i+1],z=ref[3*i+2];
    const peito=.66*gauss(x,.075,.030)*gauss(y,1.296,.053)*suave(z,.05,.105);
    const virilha=.80*gauss(x,0,.032)*gauss(y,.836,.063)*suave(z,-.038,.028);
    const w=peito+virilha;
    if(w>.035&&vizinhos[i].size)afetados.push({i,w});
  }
  for(let passagem=0;passagem<9;passagem++){
    const anterior=pos.slice();
    for(const {i,w} of afetados){
      let z=0;
      for(const j of vizinhos[i])z+=anterior[3*j+2];
      pos[3*i+2]=T.MathUtils.lerp(anterior[3*i+2],z/vizinhos[i].size,w);
    }
  }
}

export function geometriaBaseAvatarBlender(m:ConfigBaseAvatar["medidas"]={}, aparencia:ConfigBaseAvatar["aparencia"]={}, bracosLevantados=false){
  const g=new T.BufferGeometry();
  const faces=ixOriginal??=new Uint16Array(inteiro16(IDX_BASE_BLENDER,false));
  if(!referenciaRoupa){
    // A base aprovada no Blender continua sendo a referência de regiões (roupa, tons de pele, máscaras do rosto):
    // a topologia é a mesma do corpo humano, vértice a vértice.
    referenciaRoupa=Float32Array.from(inteiro16(POS_BASE_BLENDER,true),n=>n/10000);
    // Tom regional e sombra das cavidades (orelhas, narinas, dedos, axilas) vêm da base de referência:
    // ficam iguais em qualquer pose ou ajuste, sem a pele "piscar" ao mexer num controle.
    const ao=oclusaoCavidades(referenciaRoupa,faces,referenciaRoupa.length/3);
    peleBase=tonsPeleAvatar(referenciaRoupa).map((v,i)=>v*ao[(i/3)|0]);
  }
  const ref=referenciaRoupa;
  // O corpo vem inteiro de corpos humanos reais; os controles só escolhem a mistura.
  const {pos,juntas}=gerarCorpoHumanoComEsqueleto(parametrosCorpo(m,aparencia.tracos),bracosLevantados?"bracosLevantados":"repouso");
  // Juntas do esqueleto na pose de repouso: a animação gira os ossos em torno delas.
  g.userData.esqueleto=juntas;
  suavizarManequim(pos,faces,ref);
  const a=(k:keyof typeof m)=>((m[k]??50)-50)/50;
  const lr=a("larguraRosto"),ar=a("alturaRosto"),nariz=a("nariz"),mandibula=a("mandibula"),queixo=a("queixo");
  const labios=a("labios"),macas=a("macas"),orelhas=a("orelhas"),boca=a("larguraBoca"),olho=a("tamanhoOlho"),dist=a("distanciaOlhos");
  if(lr||ar||nariz||mandibula||queixo||labios||macas||orelhas||boca||olho||dist){
    // Ajustes do rosto: medidos na cabeça de referência e levados à cabeça do corpo atual na mesma escala.
    const escala=(pos[879*3+1]-pos[495*3+1])/(ref[879*3+1]-ref[495*3+1]);
    for(let i=0;i<pos.length;i+=3){
      const x=ref[i],y=ref[i+1],z=ref[i+2],abs=Math.abs(x),lado=Math.sign(x);
      const cabeca=suave(y,1.493,1.58);
      if(!cabeca)continue;
      const frente=suave(z,.015,.085), parteRosto=cabeca*frente;
      const maxilar=gauss(y,1.53,.056), zonaBoca=gauss(y,1.564,.030), zonaOlho=gauss(y,1.628,.025);
      const dx=x*(.14*lr*cabeca+.16*mandibula*maxilar*parteRosto)
        +lado*(.011*orelhas*suave(abs,.058,.077)*gauss(y,1.616,.057)
          +parteRosto*(.009*dist*zonaOlho*gauss(abs,.033,.026)+.009*boca*zonaBoca*gauss(abs,.028,.024)));
      const dy=cabeca*(.14*ar*(y-1.61)-.020*queixo*maxilar*frente)
        +.13*olho*(y-1.628)*zonaOlho*parteRosto*gauss(abs,.036,.024);
      const dz=parteRosto*(.022*nariz*gauss(abs,0,.024)*gauss(y,1.605,.048)+.012*labios*zonaBoca*gauss(abs,0,.037)
        +.013*macas*gauss(abs,.058,.03)*gauss(y,1.607,.045));
      pos[i]+=dx*escala;pos[i+1]+=dy*escala;pos[i+2]+=dz*escala;
    }
  }
  deformarExpressoesBaseBlender(pos,aparencia);
  g.setAttribute("position",new T.BufferAttribute(pos,3));
  g.setAttribute("color",new T.BufferAttribute(peleBase!,3));
  g.setAttribute("referenciaRoupa",new T.BufferAttribute(ref,3));
  g.setIndex(new T.BufferAttribute(faces,1));
  g.addGroup(0,INDICES_PELE_BASE_BLENDER,0);
  g.addGroup(INDICES_PELE_BASE_BLENDER,faces.length-INDICES_PELE_BASE_BLENDER,1);
  g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}

export function montarBaseAvatarBlender(c:ConfigBaseAvatar=CONFIG_BASE_AVATAR,bracosLevantados=false,cenaLeve=false){
  const raiz=new T.Group();
  const g=geometriaBaseAvatarBlender(c.medidas,c.aparencia,bracosLevantados);
  const pele=superficieEstudio(new T.MeshStandardMaterial({
    color:CORES_PELE_BASE[c.pele],roughness:.64,vertexColors:true,envMapIntensity:.2,
  }),"pele","lisa",undefined,{tatuagens:listaTatuagens(c.aparencia.tatuagens),tinta:c.aparencia.corTinta});
  const corpo=new T.Mesh(g,cenaLeve?pele:[pele,pele]);
  corpo.name="NordTool | anatomia humana";
  corpo.userData.malhaCaminhada=true;
  corpo.userData.bracosLevantados=bracosLevantados;
  raiz.add(corpo);
  const camadas=montarRoupasBaseAvatarBlender(corpo,{...c.aparencia,corRoupa:c.roupa==="original"?undefined:c.roupa});
  if(camadas.raiz.children.length)raiz.add(camadas.raiz);
  const detalhes=detalhesBaseAvatarBlender(corpo,{...c.aparencia,acessorio:c.aparencia.acessorio==="radio"?undefined:c.aparencia.acessorio},cenaLeve);
  if(detalhes.raiz.children.length){detalhes.raiz.userData.acompanhaCabeca=true;raiz.add(detalhes.raiz);}
  const cabelo=c.aparencia.capacete?null:encaixarCabeloAvatarBlender(corpo,c.cabelo,c.corCabelo,CORES_PELE_BASE[c.pele],cenaLeve);
  if(cabelo){cabelo.raiz.userData.acompanhaCabeca=true;raiz.add(cabelo.raiz);}
  const objeto=objetoNaMao(corpo,c.aparencia.objeto,esqueletoCorpoHumano()?.ossos);
  if(objeto)raiz.add(objeto);
  // Pele e roupas: trama e estampa presas à forma montada, para não escorregarem quando o corpo anima.
  raiz.traverse(o=>{
    const m=o as T.Mesh;if(!m.isMesh)return;
    const lista=Array.isArray(m.material)?m.material:[m.material];
    if(lista.every(x=>x.userData.estudio))fixarTrama(m.geometry,lista[0]);
  });
  return {raiz,dispose:()=>{
    cabelo?.dispose();detalhes.dispose();camadas.dispose();g.dispose();pele.dispose();
    objeto?.traverse(o=>{const m=o as T.Mesh;if(m.isMesh){m.geometry.dispose();(m.material as T.Material).dispose();}});
  }};
}
