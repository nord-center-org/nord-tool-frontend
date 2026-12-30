import { Box3,MathUtils,Mesh,type Group,Quaternion,Vector3 } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_LANCEIRO={Caminhada:1.44,Ataque:1.43,Morte:1.64} as const;
// t, deslizamento, mergulho, torção, braço da lança, ponta, ombro livre e leme do manto.
type Quadro=[number,number,number,number,number,number,number,number];
const base:Quadro=[0,0,0,0,0,0,0,0];
const bote:Quadro[]=[
  base,[.23,-.088,-.045,-.19,.19,-.30,-.29,.21],
  [.44,-.16,-.068,-.30,.31,-.53,-.44,.33],
  [.61,.32,-.14,.25,-.71,1.24,.39,-.44],
  [.72,.37,-.11,.31,-.64,1.11,.44,-.35],
  [.94,.19,-.065,.19,-.33,.71,.29,-.21],
  [1.43,0,0,0,0,0,0,0],
];
const cair:Quadro[]=[
  base,[.18,.048,.028,.11,-.24,.24,-.22,.25],
  [.42,.18,-.17,-.25,.26,.56,.64,-.38],
  [.71,.28,-.28,-.56,.43,.76,.83,-.51],
  [1.03,.48,-.40,-.81,.36,.95,.97,-.40],
  [1.64,.56,-.40,-.84,.34,1.07,1.04,-.34],
];
function pose(t:number,frames:Quadro[]):Quadro{
  const i=frames.findIndex(q=>t<q[0]);
  if(i<=0)return frames[frames.length-1];
  const a=frames[i-1],b=frames[i],f=MathUtils.smoothstep(t,a[0],b[0]);
  return a.map((v,k)=>MathUtils.lerp(v,b[k],f)) as Quadro;
}
export function controlarLanceiro(g:Group){
  const p=(n:string)=>g.getObjectByName("lanceiro-pista:"+n);
  const corpo=p("base"),torax=p("torax"),elmo=p("elmo"),ombro=p("ombro:1"),livre=p("ombro:-1"),lanca=p("lanca"),manto=p("manto");
  const pernas=[-1,1].map(s=>({s,coxa:p("coxa:"+s)!,joelho:p("joelho:"+s)!,patim:p("patim:"+s)!}));
  if(!corpo||!torax||!elmo||!ombro||!livre||!lanca||!manto||pernas.some(p=>!p.coxa||!p.joelho||!p.patim))return undefined;
  const tecido: {malha:Mesh;original:Float32Array}[]=[];
  manto.traverse(o=>{if(o instanceof Mesh)tecido.push({malha:o,original:Float32Array.from(o.geometry.getAttribute("position").array)});});
  const caixa=new Box3(),pos=corpo.position.clone(),v=new Vector3();
  const piso=caixa.setFromObject(g,true).min.y-g.getWorldPosition(v).y;
  const armaPos=lanca.position.clone(),solta=new Vector3(),eixo=new Quaternion(),qArma=new Quaternion();
  const horizontal=new Quaternion().setFromUnitVectors(new Vector3(.65,1.62,.94).normalize(),new Vector3(.94,0,.34).normalize());
  const dobra=new Vector3();
  const corpoSemLanca:Mesh[]=[];corpo.traverse(o=>{if(o instanceof Mesh&&o.parent?.parent!==lanca)corpoSemLanca.push(o);});
  const apoios=pernas.map(({coxa,patim})=>[coxa.position.y,caixa.setFromObject(patim,true).min.y]);
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),a=t*Math.PI*2/TEMPOS_LANCEIRO.Caminhada,patinar=mov==="Caminhada",morte=mov==="Morte";
    const s=Math.sin(a),giro=patinar?.23*s:0,queda=morte?MathUtils.smoothstep(t,.21,1.13):0;
    const q=patinar?[0,.056*Math.cos(2*a),.025-.038*s*s,giro,-.14*s,.12*Math.cos(a),.24*s,.29*Math.sin(a+.7)]:
      morte?pose(t,cair):mov==="Ataque"?pose(t,bote):base;
    const [,z,y,torcao,bra,haste,contra,pano]=q;
    const rolar=patinar?-.19*s:1.49*queda;
    const inclinar=(patinar?.12:0)+.89*queda+(mov==="Ataque"?-.7*y-.37*bra:0);
    corpo.position.set(pos.x+(patinar?.145*s:.30*queda),pos.y+y,pos.z+z);
    corpo.rotation.set(inclinar,.15*torcao,rolar);
    torax.rotation.set(.13*queda,torcao,-.38*rolar);
    elmo.rotation.set(-.16*inclinar,-.43*torcao,-.17*rolar);
    ombro.rotation.set(bra,-.26*torcao,-.12-.26*queda+(mov?0:.12));
    livre.rotation.set(contra,.38*torcao,.44*queda);
    lanca.position.copy(armaPos);lanca.rotation.set(haste,.24*torcao,0);
    manto.rotation.set(pano*.34,0,-.29*rolar);
    for(const {malha,original} of tecido){
      const attr=malha.geometry.getAttribute("position");
      for(let i=0;i<attr.count;i++){
        const x=original[i*3],y=original[i*3+1],z=original[i*3+2],w=MathUtils.clamp((1.44-y),0,1)**1.65;
        attr.setXYZ(i,x+w*pano*.31,y+w*Math.abs(pano)*.11,z+w*(-.2*inclinar+.22*pano));
      }
      attr.needsUpdate=true;malha.geometry.computeVertexNormals();
    }
    pernas.forEach(({s,coxa,joelho,patim},i)=>{
      const fase=s*Math.sin(a),retorno=patinar?Math.max(0,fase):0;
      coxa.position.y=apoios[i][0];
      coxa.rotation.set(patinar?-.24*s*Math.cos(a)-.15*retorno: .59*s*y-.76*queda,
        patinar?s*(.12+.30*retorno):.34*s*queda,patinar?s*.35*retorno:.35*s*queda);
      joelho.rotation.x=.51*retorno+.75*queda-.67*y;
      patim.rotation.set(-.63*coxa.rotation.x-.50*joelho.rotation.x, -s*.11*retorno,patinar?-.44*rolar:.36*queda);
      if(mov&&!morte){
        patim.updateWorldMatrix(true,true);
        coxa.position.y+=(apoios[i][1]+.087*retorno**2-caixa.setFromObject(patim,true).min.y)/(Math.cos(inclinar)*Math.cos(rolar));
      }
    });
    if(morte){
      g.updateWorldMatrix(true,true);
      const chao=g.getWorldPosition(v).y+piso,abandono=MathUtils.smoothstep(t,.33,.96);
      caixa.makeEmpty();
      for(const malha of corpoSemLanca)caixa.expandByObject(malha,true);
      const minimo=caixa.min.y;
      corpo.position.y+=Math.max(0,chao-minimo)-Math.max(0,minimo-chao)*MathUtils.smoothstep(t,.24,1.03);
      if(abandono>0&&lanca.parent){
        const pai=lanca.parent;
        g.localToWorld(solta.set(.63,.20,.66));
        lanca.position.lerp(pai.worldToLocal(solta),abandono);
        g.getWorldQuaternion(qArma).multiply(horizontal);
        pai.getWorldQuaternion(eixo).invert().multiply(qArma);
        lanca.quaternion.slerp(eixo,abandono);
        lanca.updateWorldMatrix(true,true);
        const altura=caixa.setFromObject(lanca,true).min.y-chao;
        solta.setFromMatrixPosition(lanca.matrixWorld);
        solta.y-=altura<0?altura:altura*abandono;
        lanca.position.copy(pai.worldToLocal(solta));
      }
      const cairPano=MathUtils.smoothstep(t,.63,1.39);
      if(cairPano>0){
        manto.updateWorldMatrix(true,true);
        const ombreira=manto.getWorldPosition(v).y;
        for(const {malha} of tecido){
          const attr=malha.geometry.getAttribute("position");
          for(let i=0;i<attr.count;i++){
            malha.localToWorld(dobra.fromBufferAttribute(attr,i));
            dobra.y-=Math.max(0,dobra.y-ombreira)*cairPano*.88;
            malha.worldToLocal(dobra);attr.setXYZ(i,dobra.x,dobra.y,dobra.z);
          }
          attr.needsUpdate=true;malha.geometry.computeVertexNormals();
        }
      }
    }
  };
}
