import * as T from "three";
import { IDX_BASE_BLENDER, INDICES_PELE_BASE_BLENDER, POS_BASE_BLENDER } from "./dadosBaseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR, CORES_PELE_BASE, type ConfigBaseAvatar } from "./configBaseAvatar.ts";
import { detalhesBaseAvatarBlender, deformarExpressoesBaseBlender, encaixarCabeloAvatarBlender } from "./detalhesBaseAvatarBlender.ts";
import { montarRoupasBaseAvatarBlender } from "./roupasBaseAvatarBlender.ts";
import { DELTA_BRACOS_BASE } from "./deltaBracosBase.ts";
import { tonsPeleAvatar } from "./peleAvatarRealista.ts";
import { superficieEstudio } from "./superficieEstudio3d.ts";
import { aplicarMusculaturaRigBase, aplicarPoseRigBase, ORIGEM_RIG_BASE } from "./rigBaseAvatarBlender.ts";

function inteiro16(base64:string, comSinal:boolean) {
  const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
  const data=new DataView(bytes.buffer);
  const numeros=comSinal?new Int16Array(bytes.length/2):new Uint16Array(bytes.length/2);
  for(let i=0;i<numeros.length;i++)numeros[i]=comSinal?data.getInt16(i*2,true):data.getUint16(i*2,true);
  return numeros;
}

let posOriginal:Float32Array|undefined, ixOriginal:Uint16Array|undefined;
let peleBase:Float32Array|undefined, referenciaRoupa:Float32Array|undefined;
const suave=T.MathUtils.smoothstep;
const gauss=(v:number,m:number,s:number)=>Math.exp(-(((v-m)/s)**2));

// Manequim sem peças: suaviza só os relevos anatômicos íntimos; mantém a silhueta e nenhuma face é removida.
function suavizarManequim(pos:Float32Array,ix:Uint16Array){
  const vizinhos=Array.from({length:pos.length/3},()=>new Set<number>());
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2];
    vizinhos[a].add(b).add(c);vizinhos[b].add(a).add(c);vizinhos[c].add(a).add(b);
  }
  const afetados:{i:number;w:number}[]=[];
  for(let i=0;i<pos.length/3;i++){
    const x=Math.abs(pos[3*i]),y=pos[3*i+1],z=pos[3*i+2];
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
  if(!posOriginal){
    const bruto=Float32Array.from(inteiro16(POS_BASE_BLENDER,true),n=>n/10000);
    posOriginal=bruto.slice();
    referenciaRoupa=bruto;
    const delta=new DataView(Uint8Array.from(atob(DELTA_BRACOS_BASE),c=>c.charCodeAt(0)).buffer);
    for(let i=0;i<delta.byteLength;i+=8){
      const alvo=delta.getUint16(i,true)*3;
      for(let eixo=0;eixo<3;eixo++)posOriginal[alvo+eixo]+=delta.getInt16(i+2+2*eixo,true)/1e6;
    }
    suavizarManequim(posOriginal,faces);
    peleBase=tonsPeleAvatar(bruto);
  }
  const pos=posOriginal.slice();
  const a=(k:keyof typeof m)=>((m[k]??50)-50)/50;
  aplicarMusculaturaRigBase(pos,a("bracos"));
  const largura=a("larguraCorpo"),altura=a("alturaCorpo"),pernas=a("pernas");
  const ombros=a("ombros"),cintura=a("cintura"),quadril=a("quadril"),barriga=a("barriga"),peitoral=a("peito");
  const lr=a("larguraRosto"),ar=a("alturaRosto"),nariz=a("nariz"),mandibula=a("mandibula"),queixo=a("queixo");
  const labios=a("labios"),macas=a("macas"),orelhas=a("orelhas"),boca=a("larguraBoca"),olho=a("tamanhoOlho"),dist=a("distanciaOlhos");
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2],abs=Math.abs(x),lado=Math.sign(x);
    // Uma única transformação para pele e roupa: não há costura de malhas a abrir.
    const tronco=1-suave(abs,.198,.256);
    const cabeca=suave(y,1.493,1.58);
    const frente=suave(z,.015,.085), parteRosto=cabeca*frente;
    const peito=gauss(y,1.36,.118)*suave(abs,.04,.23);
    const t=tronco*(.22*cintura*gauss(y,1.13,.09)+.19*quadril*gauss(y,.972,.105));
    const maxilar=gauss(y,1.53,.056), zonaBoca=gauss(y,1.564,.030), zonaOlho=gauss(y,1.628,.025);
    pos[i]=x*(1+.14*largura*(1-.73*cabeca)+t+.14*lr*cabeca+.16*mandibula*maxilar*parteRosto)
      +lado*(.032*ombros*peito + .011*orelhas*suave(abs,.058,.077)*gauss(y,1.616,.057)
        +parteRosto*(.009*dist*zonaOlho*gauss(abs,.033,.026)+.009*boca*zonaBoca*gauss(abs,.028,.024)));
    pos[i+1]=(y+.12*pernas*suave(y,0,.89)+cabeca*(.14*ar*(y-1.61)-.020*queixo*maxilar*frente)
      +.13*olho*(y-1.628)*zonaOlho*parteRosto*gauss(abs,.036,.024))*(1+.15*altura);
    pos[i+2]=z+.032*barriga*tronco*gauss(y,1.104,.098)*suave(z,.015,.085)
      -.015*quadril*tronco*gauss(y,.96,.084)*(1-suave(z,-.13,-.045))
      // Volume do peito: 0 deixa o tórax plano (corpo masculino), 100 dá mais volume aos seios.
      +.014*peitoral*tronco*gauss(abs,.088,.042)*gauss(y,1.274,.05)*suave(z,.03,.09)
      +parteRosto*(.022*nariz*gauss(abs,0,.024)*gauss(y,1.605,.048)+.012*labios*zonaBoca*gauss(abs,0,.037)
        +.013*macas*gauss(abs,.058,.03)*gauss(y,1.607,.045));
  }
  deformarExpressoesBaseBlender(pos,aparencia);
  if(bracosLevantados)aplicarPoseRigBase(pos,altura,largura,pernas);
  g.setAttribute("position",new T.BufferAttribute(pos,3));
  g.setAttribute("color",new T.BufferAttribute(peleBase!,3));
  g.setAttribute("referenciaRoupa",new T.BufferAttribute(referenciaRoupa!,3));
  g.setIndex(new T.BufferAttribute(faces,1));
  g.addGroup(0,INDICES_PELE_BASE_BLENDER,0);
  g.addGroup(INDICES_PELE_BASE_BLENDER,faces.length-INDICES_PELE_BASE_BLENDER,1);
  g.userData.origemRig=ORIGEM_RIG_BASE;
  g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}

export function montarBaseAvatarBlender(c:ConfigBaseAvatar=CONFIG_BASE_AVATAR,bracosLevantados=false){
  const raiz=new T.Group();
  const g=geometriaBaseAvatarBlender(c.medidas,c.aparencia,bracosLevantados);
  const pele=superficieEstudio(new T.MeshStandardMaterial({
    color:CORES_PELE_BASE[c.pele],roughness:.64,vertexColors:true,envMapIntensity:.2,
  }),"pele");
  const materiais=[pele,pele];
  const corpo=new T.Mesh(g,materiais);
  corpo.name="NordTool | anatomia humana";
  corpo.userData.malhaCaminhada=true;
  raiz.add(corpo);
  const camadas=montarRoupasBaseAvatarBlender(corpo,{...c.aparencia,corRoupa:c.roupa==="original"?undefined:c.roupa});
  if(camadas.raiz.children.length)raiz.add(camadas.raiz);
  const detalhes=detalhesBaseAvatarBlender(corpo,{...c.aparencia,acessorio:c.aparencia.acessorio==="radio"?undefined:c.aparencia.acessorio});
  if(detalhes.raiz.children.length){detalhes.raiz.userData.acompanhaCabeca=true;raiz.add(detalhes.raiz);}
  const cabelo=c.aparencia.capacete?null:encaixarCabeloAvatarBlender(corpo,c.cabelo,c.corCabelo,CORES_PELE_BASE[c.pele]);
  if(cabelo){cabelo.raiz.userData.acompanhaCabeca=true;raiz.add(cabelo.raiz);}
  return {raiz,dispose:()=>{
    cabelo?.dispose();detalhes.dispose();camadas.dispose();g.dispose();pele.dispose();
  }};
}
