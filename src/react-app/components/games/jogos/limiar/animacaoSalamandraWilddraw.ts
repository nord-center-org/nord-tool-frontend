import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_SALAMANDRA={Caminhada:1.04,Ataque:1.18,Morte:1.46} as const;
const curva=T.MathUtils.smoothstep;
const tau=2*Math.PI;
export function controlarSalamandra(obj:T.Group){
  const parte=(id:string)=>obj.getObjectByName("salamandra:"+id);
  const raiz=parte("raiz"),tronco=parte("torax"),pescoço=parte("pescoco"),quadril=parte("quadril");
  const base=parte("cauda-base"),ponta=parte("cauda-ponta"),boca=parte("mandibula");
  if(!raiz||!tronco||!pescoço||!quadril||!base||!ponta||!boca)return;
  const patas=[-1,1].flatMap(s=>["frente","tras"].map((fase,i)=>{
    const p=parte("pata:"+fase+":"+s),d=parte("dedos:"+fase+":"+s);
    return {s,i,p,d,origem:p?.position.clone()};
  }));
  if(patas.some(p=>!p.p||!p.d||!p.origem))return;
  const origem=raiz.position.clone(),volume=new T.Box3(),mundo=new T.Vector3();
  const piso=volume.setFromObject(obj,true).min.y-obj.getWorldPosition(mundo).y;
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),andar=mov==="Caminhada",atacar=mov==="Ataque",morrer=mov==="Morte";
    const fase=andar?t*tau/TEMPOS_SALAMANDRA.Caminhada:0,passo=andar?Math.sin(fase):0;
    const armar=atacar?curva(t,0,.32)*(1-curva(t,.34,.54)):0;
    const chicote=atacar?curva(t,.34,.49)*(1-curva(t,.56,.91)):0;
    const abrir=atacar?curva(t,.17,.42)*(1-curva(t,.59,.88)):0;
    const choque=morrer?curva(t,0,.12)*(1-curva(t,.14,.31)):0;
    const tombar=morrer?curva(t,.14,.83):0,recolher=morrer?curva(t,.24,1.19):0;
    raiz.position.copy(origem);
    raiz.position.z+=-.042*armar+.099*chicote-.041*tombar;
    raiz.rotation.set(.05*passo-.18*armar+.14*chicote-.11*choque,0,1.29*tombar);
    tronco.rotation.y=.13*passo+.23*armar-.31*chicote-.15*recolher;
    pescoço.rotation.set(.05*passo-.25*armar+.18*chicote+.25*tombar,-.19*passo-.18*armar+.28*chicote,.10*tombar);
    quadril.rotation.y=-.28*passo-.39*armar+.53*chicote+.26*recolher;
    base.rotation.set(-.05*armar+.13*chicote+.16*tombar,(andar?.39*Math.sin(fase-.68):0)-.53*armar+.58*chicote+.37*recolher,0);
    ponta.rotation.set(.14*armar-.24*chicote+.28*tombar,(andar?.35*Math.sin(fase-1.32):0)-.52*armar+.64*chicote+.50*recolher,0);
    boca.rotation.x=.51*abrir+.17*tombar;
    for(const {s,i,p,d,origem:pos} of patas){
      if(!p||!d||!pos)continue;
      const f=fase+(i+(s>0?1:0))*Math.PI,levantar=andar?Math.max(0,Math.sin(f))**2:0;
      p.position.copy(pos);p.position.y+=.068*levantar;
      p.rotation.set((andar?.37*Math.cos(f):0)+.21*chicote*(1-i)-.23*recolher,0,s*(.13*levantar+.22*armar+.41*recolher));
      d.rotation.x=-.28*levantar+.13*chicote-.57*recolher;
    }
    if(mov){
      // Atualiza os ossos e a matriz da pele também no visor girado.
      obj.updateMatrixWorld(true);
      const chão=obj.getWorldPosition(mundo).y+piso;
      raiz.position.y+=chão-volume.setFromObject(raiz,true).min.y+.025*choque;
    }
  };
}
