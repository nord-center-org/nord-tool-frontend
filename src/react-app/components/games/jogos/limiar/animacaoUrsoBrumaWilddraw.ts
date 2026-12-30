import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_URSO_BRUMA={Caminhada:1.32,Ataque:1.64,Morte:1.68} as const;
const r=T.MathUtils.smoothstep;
export function controlarUrsoBruma(obj:T.Group){
  const parte=(id:string)=>obj.getObjectByName("urso-bruma:"+id);
  const corpo=parte("corpo"),cangote=parte("cangote"),cabeca=parte("cabeca"),boca=parte("boca");
  if(!corpo||!cangote||!cabeca||!boca)return;
  const patas=[-1,1].flatMap(s=>["frente","tras"].map((lugar,i)=>{
    const id=lugar+":"+s,p=parte("pata:"+id),m=parte("mao:"+id);
    return {s,i,p,m,pos:p?.position.clone()};
  }));
  if(patas.some(o=>!o.p||!o.m||!o.pos))return;
  const origem=corpo.position.clone(),box=new T.Box3(),ancora=new T.Vector3(),baixo=new T.Vector3(),local=new T.Vector3();
  const piso=box.setFromObject(obj,true).min.y-obj.getWorldPosition(ancora).y;
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),andar=mov==="Caminhada",ataque=mov==="Ataque",morte=mov==="Morte";
    const fase=andar?t*2*Math.PI/TEMPOS_URSO_BRUMA.Caminhada:0;
    const s=andar?Math.sin(fase):0;
    const puxar=ataque?r(t,0,.46)*(1-r(t,.52,.86)):0;
    const varrer=ataque?r(t,.53,.81)*(1-r(t,.91,1.38)):0;
    const rugir=ataque?r(t,.27,.60)*(1-r(t,.88,1.26)):0;
    const falhar=morte?r(t,0,.23)*(1-r(t,.30,.52)):0;
    const ajoelhar=morte?r(t,.23,.65):0,tombar=morte?r(t,.57,1.33):0;
    corpo.position.copy(origem);
    corpo.position.z+=-.12*puxar+.22*varrer+.18*ajoelhar;
    corpo.position.y+=(andar?.032*Math.sin(fase*2-.55):0)+.08*puxar-.06*varrer-.24*ajoelhar;
    corpo.rotation.set(-.34*puxar+.14*varrer+.15*ajoelhar,0,.045*s-.14*falhar+1.45*tombar);
    cangote.rotation.set((andar?.038*Math.sin(fase-.91):0)-.21*puxar+.19*varrer+.22*ajoelhar,-.11*puxar+.25*varrer,.07*s-.15*varrer);
    cabeca.rotation.set(.08*s-.24*rugir+.36*ajoelhar,-.13*varrer+.14*tombar,-.18*tombar);
    boca.rotation.x=.59*rugir+.13*ajoelhar;
    for(const {p,m,pos,i,s:lado} of patas){
      if(!p||!m||!pos)continue;
      const f=fase+(lado===1?Math.PI:0)+(i===1?.69:0);
      const erguida=andar?Math.max(0,Math.sin(f))**1.65:0;
      const flex=andar?Math.cos(f):0;
      const garra=i===0&&lado===1?1:0;
      const apoio=i===1?1:i===0&&lado===-1?.44:0;
      p.position.copy(pos);
      p.rotation.set(.29*flex+garra*(.89*puxar-.79*varrer)+.14*apoio*puxar-(i===0?1.03:.73)*ajoelhar,garra*(-.28*puxar+.32*varrer),lado*(.08*erguida+.54*garra*puxar-.31*garra*varrer-.38*tombar));
      m.rotation.x=.32*erguida-.34*garra*puxar+.44*garra*varrer+.51*ajoelhar;
    }
    if(mov)obj.updateWorldMatrix(true,true);
    if(andar)for(const {p,m,i,s:lado} of patas){
      const f=fase+(lado===1?Math.PI:0)+(i===1?.69:0);
      const erguida=Math.max(0,Math.sin(f))**1.65;
      if(p?.parent&&m){
        // Mantém a pata que sustenta o peso no chão, sem afastar a coxa do ombro.
        const alvo=obj.getWorldPosition(ancora).y+piso+.105*erguida;
        const atual=box.setFromObject(m,true).min.y;
        p.getWorldPosition(baixo);local.copy(baixo);baixo.y+=alvo-atual;
        p.position.add(p.parent.worldToLocal(baixo).sub(p.parent.worldToLocal(local)));
      }
    }
    if(ataque||morte){
      const chao=obj.getWorldPosition(ancora).y+piso;
      corpo.position.y+=chao-box.setFromObject(corpo,true).min.y;
    }
  };
}
