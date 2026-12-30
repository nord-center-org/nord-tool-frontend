import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";
export const TEMPOS_GOLEM={Caminhada:1.36,Ataque:1.65,Morte:1.78} as const;

// Pelve y/z, torso inclinação/lado, braço, cotovelo, cabeça, base das pernas.
type Pose=[number,number,number,number,number,number,number,number];
type Chave=[number,...Pose];
const repouso:Pose=[0,0,0,0,0,0,0,0];
const esmagar:Chave[]=[
  [0,...repouso],[.24,-.078,-.085,-.085,-.05,.29,-.20,-.06,.07],
  [.65,.102,-.095,-.28,-.035,-2.34,-.75,.23,-.06],
  [.86,.124,-.07,-.19,0,-2.67,-.59,.16,-.04],
  [1.00,-.216,.091,.66,.012,-.54,-.025,-.35,.11],
  [1.09,-.231,.106,.58,.015,-.61,-.15,-.27,.10],
  [1.24,-.115,.05,.23,-.03,-.69,-.21,-.095,.04],[1.65,...repouso],
];
const ruir:Chave[]=[
  [0,...repouso],[.19,.021,-.075,-.25,.066,.15,.12,-.19,.04],
  [.46,-.125,-.125,-.11,.19,.28,-.31,.29,.12],
  [.75,-.307,-.16,.35,.44,.52,-.50,.49,.45],
  [1.02,-.425,-.20,.27,1.12,.58,-.39,.50,.69],
  [1.26,-.391,-.20,.19,1.38,.42,-.25,.24,.79],
  [1.51,-.405,-.20,.16,1.41,.38,-.27,.29,.79],
  [1.78,-.412,-.20,.16,1.41,.38,-.27,.30,.79],
];
function ler(t:number,keys:Chave[]):Pose{
  const i=keys.findIndex(k=>t<k[0]);
  if(i<=0)return i===0?repouso:keys[keys.length-1].slice(1) as Pose;
  const a=keys[i-1],b=keys[i],f=(t-a[0])/(b[0]-a[0]),s=f*f*(3-2*f);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],s)) as Pose;
}
export function controlarGolem(obj:T.Group){
  const parte=(n:string)=>obj.getObjectByName("golem:"+n);
  const bacia=parte("bacia"),tronco=parte("tronco"),cabeca=parte("cabeca");
  if(!bacia||!tronco||!cabeca)return undefined;
  const y0=bacia.position.y,h0=cabeca.position.clone();
  const lados=[-1,1].map(s=>({s,perna:parte("perna:"+s),pe:parte("pe:"+s),ombro:parte("ombro:"+s),
    cotovelo:parte("cotovelo:"+s),punho:parte("punho:"+s)}));
  const invRaiz=new T.Matrix4(),local=new T.Matrix4(),invPai=new T.Matrix4();
  const destino=new T.Vector3(),q=new T.Quaternion(),qPai=new T.Quaternion(),r=new T.Euler();
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),anda=mov==="Caminhada",morre=mov==="Morte",ataca=mov==="Ataque";
    const f=t*2*Math.PI/TEMPOS_GOLEM.Caminhada;
    const [y,z,inclina,tombo,braco,dobra,queixo,ajoelha]=ataca?ler(t,esmagar):morre?ler(t,ruir):repouso;
    const balan=anda?Math.cos(f):0;
    const quebra=morre?T.MathUtils.smoothstep(t,.34,.95):0;
    bacia.position.set(-tombo*.125,y0+y+(anda?.033*Math.cos(2*f-.35):0),z);
    bacia.rotation.set(inclina*.37,balan*.07,tombo*.25);
    tronco.rotation.set(inclina,balan*-.16,tombo+.069*balan);
    cabeca.position.set(h0.x+quebra*.13,h0.y+quebra*.025,h0.z+quebra*.06);
    cabeca.rotation.set(queixo+(anda?.067*Math.cos(2*f-1.8):0),-.32*quebra+.13*balan,-tombo*.28);
    if(quebra>0){
      obj.updateWorldMatrix(true,true);
      invRaiz.copy(obj.matrixWorld).invert();
    }
    for(const {s,perna,pe,ombro,cotovelo,punho} of lados){
      const fase=f+(s===-1?Math.PI:0);
      const levanta=anda?Math.max(0,Math.sin(fase)):0,swing=anda?Math.cos(fase):0;
      if(perna){
        perna.position.y=.64+levanta*levanta*.103-(morre?.13*ajoelha:.045*ajoelha);
        perna.position.z=-.02+swing*.084+(morre?(s===-1?.31:-.30)*ajoelha:0);
        perna.rotation.set(swing*.118-ajoelha*(s===-1?.89:.69),morre?s*quebra*.40:0,s*ajoelha*.31);
      }
      if(pe)pe.rotation.set(-swing*.105-levanta*.19+ajoelha*.55,0,-s*ajoelha*.16);
      if(ombro&&ombro.parent){
        ombro.position.set(s*.43,1.27,.02);
        ombro.rotation.set(braco+s*balan*.21,s*(ataca?inclina*.28:0),s*(ataca?-.15*Math.abs(braco):0));
        if(quebra>0){
          // Blocos do ombro se soltam: o destino é relativo ao mob, não à câmera.
          local.multiplyMatrices(invRaiz,ombro.parent.matrixWorld);
          invPai.copy(local).invert();
          destino.set(s*.64,.323+(1-quebra)*.24,s===-1?.035:.28).applyMatrix4(invPai);
          ombro.position.lerp(destino,quebra);
          qPai.setFromRotationMatrix(local).invert();
          q.setFromEuler(r.set(s===-1?-1.30:-1.39,s*.41,s*.08));
          ombro.quaternion.slerp(qPai.multiply(q),T.MathUtils.smoothstep(t,.34,.77));
        }
      }
      if(cotovelo)cotovelo.rotation.x=dobra+quebra*.34-(anda?.13+.09*s*balan:0);
      if(punho)punho.rotation.set(dobra*.33,0,s*(quebra*.32+inclina*.16));
    }
  };
}
