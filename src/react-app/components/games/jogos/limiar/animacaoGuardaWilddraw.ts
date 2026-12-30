import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_GUARDA={Caminhada:1.24,Ataque:1.38,Morte:1.62} as const;
type Pose=[number,number,number,number,number,number,number,number,number];
type Quadro=[number,...Pose];
const repouso:Pose=[0,0,0,0,0,0,0,0,0];
// Bacia y/z, peito x/y/z, braço da lança, antebraço, escudo e capa.
const investida:Quadro[]=[
  [0,...repouso],[.24,-.073,-.07,-.11,.25,-.09,.27,-.68,-.28,.08],
  [.52,-.107,-.112,-.17,.37,-.14,.43,-.82,-.40,.15],
  [.65,-.073,.198,.19,-.31,.075,-.91,-.14,-.26,.29],
  [.77,-.095,.211,.22,-.26,.056,-.84,-.22,-.20,.35],
  [1,-.035,.075,.10,-.042,.018,-.39,-.38,-.14,-.12],
  [1.38,...repouso],
];
const ruina:Quadro[]=[
  [0,...repouso],[.20,-.014,-.052,-.18,.12,-.07,.18,-.34,-.39,.15],
  [.49,-.22,-.13,.093,.08,-.16,-.26,-.48,-.65,.39],
  [.80,-.45,-.05,.49,-.17,-.29,-.66,-.07,-.24,.58],
  [1.08,-.52,.12,.97,-.19,-.41,-.75,.37,.10,.73],
  [1.27,-.48,.16,1.02,-.24,-.46,-.59,.24,.24,.61],
  [1.62,-.503,.15,.98,-.24,-.45,-.62,.25,.20,.64],
];
function ler(t:number,quadros:Quadro[]):Pose{
  const i=quadros.findIndex(q=>t<q[0]);
  if(i<=0)return i===0?repouso:quadros[quadros.length-1].slice(1) as Pose;
  const a=quadros[i-1],b=quadros[i],f=(t-a[0])/(b[0]-a[0]),s=f*f*(3-2*f);
  return a.slice(1).map((v,k)=>T.MathUtils.lerp(v,b[k+1],s)) as Pose;
}
export function controlarGuarda(obj:T.Group){
  const parte=(nome:string)=>obj.getObjectByName("guarda:"+nome)!;
  const bacia=parte("bacia"),peito=parte("peito"),elmo=parte("elmo"),capa=parte("capa");
  if(!bacia||!peito||!elmo||!capa)return undefined;
  const lados=[-1,1].map(s=>({s,coxa:parte("coxa:"+s),joelho:parte("joelho:"+s),
    bota:parte("bota:"+s),ombro:parte("ombro:"+s),mao:parte("mao:"+s),cotovelo:parte("cotovelo:"+s)}));
  const rig=parte("rig"),caixa=new T.Box3();
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),anda=mov==="Caminhada",morre=mov==="Morte",ataca=mov==="Ataque";
    const [y,z,rx,ry,rz,braco,antebraco,escudo,pano]=ataca?ler(t,investida):morre?ler(t,ruina):repouso;
    const f=t*Math.PI*2/TEMPOS_GUARDA.Caminhada,balanco=anda?Math.cos(f):0;
    const cai=morre?T.MathUtils.smoothstep(t,.12,1.06):0,apoio=ataca?T.MathUtils.smoothstep(t,.10,.46)*(1-T.MathUtils.smoothstep(t,.78,1.38)):0;
    rig.position.y=0;
    bacia.position.set(-rz*.21,.95+y+(anda?-.033+.029*Math.cos(2*f-.43):0),z);
    peito.rotation.set(rx+(anda?.071:0),ry+balanco*.12,rz+.043*balanco);
    elmo.rotation.set(-rx*.49+(anda?.045*Math.sin(2*f-.95):0),-ry*.62,-rz*.45);
    capa.rotation.set(pano-1.35*cai+(anda?-.20+.15*Math.sin(2*f-.9):0),ry*-.32,rz*-.39+.12*balanco);
    for(const {s,coxa,joelho,bota,ombro,cotovelo,mao} of lados){
      const fase=f+(s===1?0:Math.PI),passo=anda?Math.cos(fase):0,levanta=anda?Math.max(0,Math.sin(fase)):0;
      coxa.rotation.set(-.35*passo-.28*levanta+cai*(s===1?-1.43:.15)+apoio*(s===1?-.42:.23),s*.08*cai,s*.14*cai);
      joelho.rotation.x=.75*levanta+cai*(s===1?2.27:1.67)+apoio*.23;
      bota.rotation.x=.12*passo-.31*levanta+cai*(s===1?-.65:-1.22)-apoio*(s===1?-.13:.28);
      ombro.rotation.set((s===1?braco:escudo)+balanco*(s===1?.16:-.09),s*ry*.57,s*(cai*.30-(ataca?.09*apoio:0)));
      cotovelo.rotation.x=(s===1?antebraco:-.62*apoio-.46*cai)+(anda?-.06:0);
      mao.rotation.set(s===1?Math.abs(braco)*-.80-antebraco*.64+cai*.56:-escudo*.34,0,s===1?1.57*cai:s*.08*cai);
    }
    // Usa a base da própria malha para não deixar a bota ou a lança atravessar o piso no visor.
    if(mov){
      obj.updateWorldMatrix(true,false);
      caixa.setFromObject(rig,true);
      const matriz=rig.matrixWorld.elements;
      if(matriz[5]>0)rig.position.y=Math.max(anda?-.045:0,(matriz[13]-caixa.min.y)/matriz[5]);
    }
  };
}
