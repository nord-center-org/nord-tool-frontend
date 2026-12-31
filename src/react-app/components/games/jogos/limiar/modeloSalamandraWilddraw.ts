import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ACO,AZUL,GELO,NEVE,LADOS,placaGeada } from "./mobsGeadaMateriais.ts";

type Ponto=[number,number,number];
const eixo:Ponto[]=[[0,.27,.34],[0,.26,.11],[0,.22,-.37],[-.14,.18,-.68],[-.37,.19,-.9]];
const IDs=["pescoco","torax","quadril","cauda-base","cauda-ponta"];

export function salamandraGeada(obj:T.Group){
  const raiz=new T.Group();raiz.name="salamandra:raiz";obj.add(raiz);
  const pele=bancadaMob(raiz).galho("#3e6372",[[0,.29,.47,.16],[0,.26,.11,.215],[0,.22,-.37,.17],[-.14,.18,-.68,.102],[-.37,.19,-.9,.075],[-.57,.23,-.91,.005]],12);
  const coluna=new T.SkinnedMesh(pele.geometry,pele.material);
  coluna.name="salamandra:pele";coluna.frustumCulled=false;
  raiz.remove(pele);raiz.add(coluna);
  const pontos=eixo.map(p=>new T.Vector3(...p));
  const juntas=pontos.map((p,i)=>{
    const b=new T.Bone();b.name="salamandra:"+IDs[i];b.position.copy(p);
    return b;
  });
  // A cauda fica encadeada no quadril. A cabeça se contrabalança a partir do tórax.
  const pais=[1,-1,1,2,3];
  juntas.forEach((b,i)=>{
    if(pais[i]<0){coluna.add(b);return;}
    b.position.sub(pontos[pais[i]]);juntas[pais[i]].add(b);
  });
  const xyz=pele.geometry.getAttribute("position"),ids:number[]=[],pesos:number[]=[];
  const v=new T.Vector3(),delta=new T.Vector3(),dist=new T.Vector3();
  for(let i=0;i<xyz.count;i++){
    v.fromBufferAttribute(xyz,i);
    let melhor=Infinity,k=0,w=0;
    for(let j=0;j<pontos.length-1;j++){
      delta.subVectors(pontos[j+1],pontos[j]);dist.subVectors(v,pontos[j]);
      const t=T.MathUtils.clamp(dist.dot(delta)/delta.lengthSq(),0,1);
      const d=dist.addScaledVector(delta,-t).lengthSq();
      if(d<melhor){melhor=d;k=j;w=T.MathUtils.smoothstep(t,0,1);}
    }
    ids.push(k,k+1,0,0);pesos.push(1-w,w,0,0);
  }
  pele.geometry.setAttribute("skinIndex",new T.Uint16BufferAttribute(ids,4));
  pele.geometry.setAttribute("skinWeight",new T.Float32BufferAttribute(pesos,4));
  coluna.bind(new T.Skeleton(juntas));
  function oficina(pai:T.Object3D,ancora:Ponto){
    const partes=new T.Group();partes.position.set(-ancora[0],-ancora[1],-ancora[2]);pai.add(partes);return partes;
  }
  function junta(pai:T.Group,nome:string,p:Ponto){
    const j=new T.Group();j.name="salamandra:"+nome;j.position.set(...p);pai.add(j);return oficina(j,p);
  }
  const frente=oficina(juntas[0],eixo[0]),m=bancadaMob(frente);
  m.ovo(AZUL,[0,.296,.50],[.235,.153,.258],-.21);
  const boca=bancadaMob(junta(frente,"mandibula",[0,.238,.54]));
  boca.ovo(ACO,[0,.227,.646],[.195,.079,.171]);
  const dorsos=juntas.map((b,i)=>oficina(b,eixo[i]));
  for(let i=0;i<6;i++){
    const z=.39-i*.217,x=i<4?0:-.15*(i-3),osso=[0,1,1,2,3,4][i];
    const cristal=bancadaMob(dorsos[osso]);
    placaGeada(cristal,[x,.386-i*.023,z],[.10,.23+.10*Math.sin(i*.74),.117],i%2?NEVE:GELO,i*.41);
  }
  for(const s of LADOS){
    m.olho(s*.134,.347,.677,.037,"#ffe093");
    for(const z of [-.25,.29]){
      const base=z<0?2:1,rotulo=(z<0?"tras:":"frente:")+s;
      const perna=junta(dorsos[base],"pata:"+rotulo,[s*.13,.236,z]);
      const dedos=bancadaMob(junta(perna,"dedos:"+rotulo,[s*.29,.155,z-.09]));
      bancadaMob(perna).galho(AZUL,[[s*.10,.246,z,.090],[s*.13,.236,z,.077],[s*.29,.155,z-.09,.058]],7);
      dedos.galho(AZUL,[[s*.28,.164,z-.09,.058],[s*.29,.155,z-.09,.053],[s*.32,.051,z+.113,.043]],7);
      for(let i=0;i<3;i++)dedos.galho(NEVE,[[s*.32,.05,z+.11,.022],[s*(.31+i*.052),.028,z+.184-i*.013,.013],[s*(.30+i*.068),.027,z+.22-i*.02,.003]],5);
    }
  }
}
