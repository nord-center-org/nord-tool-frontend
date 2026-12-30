import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ACO,COBRE,GELO,AZUL,LENTE,ESC,AMBAR,LADOS,NEVE,aroGeada } from "./mobsGeadaMateriais.ts";

export type PontoSerpe=[number,number,number];
export const EIXO_SERPE:PontoSerpe[]=[
  [-.29,.12,.71],[-.58,.16,.45],[-.49,.21,-.21],[.10,.24,-.57],[.60,.26,-.22],[.55,.33,.39],
  [.17,.38,.54],[-.18,.51,.26],[-.16,.77,-.12],[.16,1.08,-.18],[.24,1.39,.04],[.12,1.55,.26],
];
export const ELOS_SERPE=24, FILEIRAS_SERPE=48, FACES_SERPE=10;
const raio=(t:number)=>.064+.143*t;
const cima=new T.Vector3(0,1,0), origem=new T.Vector3(...EIXO_SERPE.at(-1)!);

export function deformarSerpe(curva:T.CatmullRomCurve3,corpo:T.BufferGeometry,elos:T.Object3D[]){
  curva.updateArcLengths();
  const quadros=curva.computeFrenetFrames(FILEIRAS_SERPE,false);
  const pos=corpo.getAttribute("position"),normal=corpo.getAttribute("normal");
  const p=new T.Vector3(),d=new T.Vector3();
  for(let i=0;i<=FILEIRAS_SERPE;i++){
    const t=i/FILEIRAS_SERPE;curva.getPointAt(t,p);
    for(let j=0;j<FACES_SERPE;j++){
      const q=j*Math.PI*2/FACES_SERPE,k=i*FACES_SERPE+j;
      d.copy(quadros.normals[i]).multiplyScalar(Math.cos(q)).addScaledVector(quadros.binormals[i],Math.sin(q));
      const r=raio(t)*(.82+.095*Math.cos(t*Math.PI*2*ELOS_SERPE));
      pos.setXYZ(k,p.x+d.x*r,p.y+d.y*r,p.z+d.z*r);normal.setXYZ(k,d.x,d.y,d.z);
    }
  }
  pos.needsUpdate=true;normal.needsUpdate=true;
  elos.forEach((elo,i)=>{
    const t=i/ELOS_SERPE;
    curva.getPointAt(t,elo.position);
    curva.getTangentAt(t,d);
    elo.quaternion.setFromUnitVectors(cima,d);
    // O espessamento acompanha a distancia aos elos adjacentes sem romper a sanfona.
    elo.scale.y=T.MathUtils.clamp(curva.getLength()/4.38,.73,1.16);
  });
}
export function curvaSerpe(){
  return new T.CatmullRomCurve3(EIXO_SERPE.map(p=>new T.Vector3(...p)));
}
export function montarSerpe(raiz:T.Group){
  const g=new T.Group();g.name="serpe:corpo";raiz.add(g);
  const m=bancadaMob(g),geo=new T.BufferGeometry();
  const qtd=(FILEIRAS_SERPE+1)*FACES_SERPE*3;
  geo.setAttribute("position",new T.BufferAttribute(new Float32Array(qtd),3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute("normal",new T.BufferAttribute(new Float32Array(qtd),3).setUsage(T.DynamicDrawUsage));
  const indices:number[]=[];
  for(let i=0;i<FILEIRAS_SERPE;i++)for(let j=0;j<FACES_SERPE;j++){
    const a=i*FACES_SERPE+j,b=i*FACES_SERPE+(j+1)%FACES_SERPE,k=FACES_SERPE;
    indices.push(a,b,a+k,b,b+k,a+k);
  }
  geo.setIndex(indices);
  const curva=curvaSerpe(),elos=Array.from({length:ELOS_SERPE},(_,i)=>{
    const t=i/ELOS_SERPE,r=raio(t),elo=new T.Group();elo.name="serpe:elo:"+i;g.add(elo);
    const b=bancadaMob(elo);
    b.malha(new T.CylinderGeometry(r*.98,r,.127,10),i%5===0?COBRE:i%3===0?ACO:AZUL);
    if(i>6&&i%3===0)b.rocha(GELO,[0,0,-r*.84],[r*.57,r*.51,r*.55],t*3);
    if(i===20)aroGeada(b,[0,.052,0],r*1.03,.019,COBRE).rotation.x=Math.PI/2;
    return elo;
  });
  deformarSerpe(curva,geo,elos);
  const fole=m.malha(geo,ESC);fole.name="serpe:fole";fole.frustumCulled=false;
  const cabeca=new T.Group(),partes=new T.Group();
  cabeca.name="serpe:cabeca";g.add(cabeca);cabeca.add(partes);
  cabeca.position.copy(origem);partes.position.copy(origem).negate();
  const c=bancadaMob(partes);
  c.ovo(GELO,[.11,1.59,.33],[.25,.191,.33],.21);
  c.ovo(ESC,[.105,1.515,.493],[.158,.050,.171],.12);
  const artic=new T.Group(),oficina=new T.Group();
  artic.name="serpe:mandibula";artic.position.set(.10,1.49,.365);partes.add(artic);
  oficina.position.copy(artic.position).negate();artic.add(oficina);
  const boca=bancadaMob(oficina);
  boca.ovo(ACO,[.10,1.485,.52],[.186,.057,.195],.15);
  boca.ovo(LENTE,[.106,1.515,.536],[.107,.021,.112],.02,true);
  for(const l of LADOS){
    c.olho(.11+l*.147,1.61,.555,.048,AMBAR);
    c.galho(COBRE,[[.11+l*.139,1.66,.20,.077],[.11+l*.248,1.78,.12,.048],[.11+l*.32,1.87,-.035,.005]],8);
    c.galho(NEVE,[[.11+l*.103,1.532,.63,.043],[.11+l*.12,1.45,.658,.033],[.11+l*.084,1.395,.667,.004]],7);
    boca.galho(NEVE,[[.1+l*.132,1.497,.53,.025],[.105+l*.117,1.553,.57,.003]],6);
  }
}
