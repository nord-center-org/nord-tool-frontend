import { Box3,MathUtils,Mesh,MeshStandardMaterial,Vector3,type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=Math.PI*2;
export const TEMPOS_REI_ECLIPSE={Caminhada:2.24,Ataque:3.14,Morte:3.27} as const;

export function controlarReiEclipse(g:Group){
  const achar=(n:string)=>g.getObjectByName("rei-eclipse:"+n);
  const trono=achar("trono"),tronco=achar("tronco"),cabeca=achar("cabeca"),coroa=achar("coroa"),halo=achar("halo");
  const lados=[-1,1].map(l=>({l,manto:achar("manto:"+l)!,bracos:[true,false].map(a=>{
    const id=(a?"alto:":"baixo:")+l;return {a,ombro:achar("ombro:"+id)!,cot:achar("cotovelo:"+id)!,mao:achar("mao:"+id)!};
  })}));
  if(!trono||!tronco||!cabeca||!coroa||!halo||lados.some(l=>!l.manto||l.bracos.some(b=>!b.ombro||!b.cot||!b.mao)))return undefined;
  const luz=new Map<MeshStandardMaterial,number>();
  tronco.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0)luz.set(o.material,o.material.emissiveIntensity);});
  const base=trono.position.clone(),cabecaBase=cabeca.position.clone(),troncoBase=tronco.position.clone(),caixa=new Box3(),origem=new Vector3();
  const piso=()=>{g.updateWorldMatrix(true,true);return caixa.setFromObject(trono,true).min.y-g.getWorldPosition(origem).y;};
  const inicial=piso();
  return(mov:MovimentoMob|undefined,t=0)=>{
    t=Math.max(0,t);const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
    const fase=anda?TAU*t/TEMPOS_REI_ECLIPSE.Caminhada:0;
    const reunir=ataca?s(t,.12,.92)*(1-s(t,1.15,1.55)):0;
    const soltar=ataca?s(t,1.10,1.46)*(1-s(t,1.63,2.63)):0;
    const onda=ataca?s(t,1.26,1.46)*(1-s(t,1.51,1.91)):0;
    const romper=morre?s(t,.08,.69):0,ceder=morre?s(t,.69,1.74):0,tombar=morre?s(t,1.49,3.02):0;
    trono.position.set(base.x+.037*Math.sin(fase),base.y+(anda?.029*Math.pow(Math.sin(fase),2):0),base.z-.054*reunir+.08*soltar);
    trono.rotation.set(.038*Math.sin(fase*2)-.035*reunir+.07*soltar+.16*tombar,0,.051*Math.sin(fase)+1.57*tombar);
    tronco.position.copy(troncoBase);tronco.position.y-=.34*ceder;
    tronco.rotation.set(.041*Math.sin(fase)-.08*reunir+.18*soltar+.15*ceder,.06*Math.sin(fase)+.15*reunir-.18*soltar,.045*Math.sin(fase)-.06*tombar);
    cabeca.position.copy(cabecaBase);cabeca.position.y-=.16*ceder;
    cabeca.rotation.set(.034*Math.sin(fase)-.16*reunir+.12*soltar+.44*ceder,0,-.25*tombar);
    coroa.rotation.set(.11*Math.sin(fase)-.36*reunir+.23*soltar-.75*tombar,.20*Math.sin(fase)+.44*reunir-.31*soltar,.47*romper-.81*tombar);
    halo.scale.setScalar(1+.29*onda);
    for(const [m,b] of luz)m.emissiveIntensity=b*(1+1.3*reunir+2.9*onda)*(1-(morre?s(t,.25,2.24):0));
    for(const {l,manto,bracos} of lados){
      manto.rotation.set(.10*(anda?Math.sin(fase+l*.29):0)+.14*soltar+.21*ceder,0,l*(.22*soltar-.24*tombar));
      for(const {a,ombro,cot,mao} of bracos){
        const q=anda?Math.sin(fase+l*.42+(a?0:.97)):0;
        ombro.rotation.set(.08*q-.36*reunir*(a?1:.78)-.53*soltar+.43*ceder,l*(.075*q+.76*reunir-.28*soltar+1.25*tombar),l*(.10*q+(a?.23:-.25)*reunir+(a?-.31:.36)*soltar-.52*ceder));
        cot.rotation.set(.07*q-.24*reunir+.41*soltar+.25*ceder,l*(.22*reunir-.17*soltar-.37*tombar),l*(.18*reunir-.17*soltar+.15*ceder));
        mao.rotation.set(.20*reunir-.28*soltar+.39*tombar,l*(.18*reunir-.34*soltar),l*(.13*q+.34*ceder));
        if(morre){
          ombro.rotation.set(MathUtils.lerp(ombro.rotation.x,.10,ceder),MathUtils.lerp(ombro.rotation.y,l*.10,ceder),MathUtils.lerp(ombro.rotation.z,l*(a?-2.20:-1.65),ceder));
          cot.rotation.set(.24*ceder,0,-l*1.05*ceder);
          mao.rotation.set(.23*ceder,0,l*.14*ceder);
        }
      }
    }
    const falta=inicial-piso();trono.position.y+=anda||ataca?falta:Math.max(0,falta)+Math.min(0,falta)*tombar;
  };
}
