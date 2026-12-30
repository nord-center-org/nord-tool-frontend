import { Box3, MathUtils, Mesh, MeshStandardMaterial, Vector3, type Group } from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

const s=MathUtils.smoothstep,TAU=2*Math.PI;
export const TEMPOS_ESFINGE={Caminhada:1.32,Ataque:2.56,Morte:2.70} as const;

export function controlarEsfinge(g:Group){
  const achar=(n:string)=>g.getObjectByName("esfinge:"+n);
  const corpo=achar("corpo"),mascara=achar("mascara"),cauda=achar("cauda"),ponta=achar("ponta"),fissuras=achar("fissuras");
  const lados=[-1,1].map(l=>({l,asa:achar("asa:"+l)!,
    placas:Array.from({length:5},(_,i)=>achar("placa:"+l+":"+i)!),
    pernas:[true,false].map(f=>{const id=(f?"frente:":"tras:")+l;
      return {f,perna:achar("perna:"+id)!,canela:achar("canela:"+id)!,pata:achar("pata:"+id)!};})}));
  if(!corpo||!mascara||!cauda||!ponta||!fissuras||lados.some(k=>!k.asa||k.placas.some(v=>!v)||k.pernas.some(p=>!p.perna||!p.canela||!p.pata)))return undefined;
  const luz=new Map<MeshStandardMaterial,number>();
  for(const area of [fissuras,mascara])area.traverse(o=>{
    if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissiveIntensity>0)luz.set(o.material,o.material.emissiveIntensity);
  });
  const base=corpo.position.clone(),b=new Box3(),origem=new Vector3();
  const altura=()=>{g.updateWorldMatrix(true,true);return b.setFromObject(corpo,true).min.y-g.getWorldPosition(origem).y;};
  const piso=altura();
  return(mov:MovimentoMob|undefined,t=0)=>{
    t=Math.max(0,t);
    const a=mov==="Caminhada"?TAU*t/TEMPOS_ESFINGE.Caminhada:0;
    const anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
    const enrolar=ataca?s(t,.06,.73)*(1-s(t,.74,1.07)):0;
    const pulo=ataca?s(t,.73,1.02)*(1-s(t,1.09,1.28)):0;
    const avancar=ataca?s(t,.79,1.24)*(1-s(t,1.48,2.51)):0;
    const impacto=ataca?s(t,1.02,1.24)*(1-s(t,1.35,1.64)):0;
    const abaixar=morre?s(t,.13,.91):0;
    const tombar=morre?s(t,.69,1.96):0;
    const assentar=morre?s(t,1.58,2.52):0;
    const tremor=morre?.07*Math.sin(19*t)*s(t,.33,.66)*(1-s(t,.77,1.19)):0;
    corpo.position.set(base.x+.025*Math.sin(a)+.30*tombar,base.y+(anda?.022*Math.sin(2*a):0)-.155*enrolar+.20*pulo-.083*impacto-.64*abaixar,
      base.z-.16*enrolar+.46*avancar);
    corpo.rotation.set(.083*Math.sin(a)-.25*enrolar+.24*pulo+.42*impacto+.30*abaixar-.18*tombar,
      .085*Math.sin(a)+.15*enrolar-.18*impacto+.25*tombar,.047*Math.sin(a)-.14*pulo+.16*impacto-1.33*tombar+tremor);
    mascara.rotation.set(-.09*Math.sin(a)+.35*enrolar-.20*pulo-.32*impacto+.31*abaixar,.069*Math.sin(a)+.19*enrolar-.24*impacto+.27*assentar,.12*assentar);
    cauda.rotation.set(-.18*Math.sin(a)+.42*enrolar-.32*pulo+.31*abaixar,.24*(anda?Math.sin(a-.4):0)+.38*enrolar-.64*impacto-.47*tombar,.20*tombar);
    ponta.rotation.set(.29*(anda?Math.sin(a-.61):0)-.44*impacto-.41*tombar,.26*Math.sin(a)+.30*enrolar,0);
    for(const [material,baseLuz] of luz)material.emissiveIntensity=baseLuz*(1+1.34*enrolar+2.17*impacto)*(1-(morre?s(t,.49,2.06):0));
    for(const {l,asa,placas,pernas} of lados){
      const batida=anda?Math.sin(a-l*.39):0;
      asa.rotation.set(.055*batida+.36*enrolar-.47*pulo+.18*impacto+.27*tombar,
        l*(.068*batida+.25*enrolar-.41*pulo+1.40*tombar),
        l*(.127*batida-.31*enrolar+.69*pulo-.37*impacto+(l>0?.32:.59)*tombar));
      placas.forEach((p,i)=>{
        const atraso=anda?Math.sin(a-i*.29+l*.22):0;
        p.rotation.set(.047*atraso-.21*tombar*(i/4),l*(.067*atraso+.15*pulo),l*(.053*atraso-.035*i*impacto+.039*i*tombar));
      });
      for(const {f,perna,canela,pata} of pernas){
        const fase=a+(l<0?Math.PI:0)+(f?0:Math.PI*.66),passo=anda?Math.sin(fase):0;
        const suspensa=anda?Math.max(0,Math.cos(fase)):0;
        const golpe=f?(l>0?1:.59):.22;
        perna.rotation.set(.315*passo+.30*enrolar-.94*pulo*golpe-.51*avancar*golpe+.28*impacto+
          (f?-.25:.30)*abaixar+(f?2.18:1.27)*tombar,
          l*(.19*pulo+.17*impacto-.20*tombar),l*(.08*suspensa+.15*enrolar+(l>0?-.18:.42)*tombar));
        canela.rotation.x=.62*suspensa+.62*enrolar+.81*pulo*(f?1:.60)-.30*avancar+(f?1.18:1.22)*abaixar-.77*tombar;
        pata.rotation.set(-.23*passo-.43*suspensa-.29*enrolar+.54*pulo*golpe+.41*tombar,0,l*.24*tombar);
      }
    }
    const falta=piso-altura();
    if(anda)corpo.position.y+=falta;
    if(ataca)corpo.position.y+=falta+(.24*pulo);
    if(morre)corpo.position.y+=Math.max(0,falta)+Math.min(0,falta)*assentar;
  };
}
