import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_CANTOR={Caminhada:1.33,Ataque:1.78,Morte:1.68} as const;
const passo=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
export function controlarCantor(obj:T.Group){
  const p=(n:string)=>obj.getObjectByName("cantor:"+n)!;
  const nucleo=p("nucleo"),cabeca=p("cabeca"),cajado=p("cajado"),boca=p("boca");
  if(!nucleo||!cabeca||!cajado||!boca)return undefined;
  const lanterna=p("lanterna") as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const ondas=[p("onda:0"),p("onda:1")] as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>[];
  const caixa=new T.Box3(),luzInicial=lanterna.material.emissiveIntensity;
  const corInicial=lanterna.material.color.clone(),corExtinta=new T.Color("#384640");
  const lados=[-1,1].map(s=>({s,manto:p("manto:"+s),ramo:p("ramo:"+s),ombro:p("ombro:"+s),
    raizes:[0,1].map(i=>({i,raiz:p("raiz:"+s+":"+i),dedo:p("dedo:"+s+":"+i)}))}));
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),anda=mov==="Caminhada",canta=mov==="Ataque",morre=mov==="Morte";
    const f=t*2*Math.PI/TEMPOS_CANTOR.Caminhada,bal=anda?Math.sin(f):0;
    const carga=canta?passo(t,.04,.48)*(1-passo(t,.58,.83)):0;
    const canto=canta?passo(t,.49,.76)*(1-passo(t,1.10,1.58)):0;
    const cede=morre?passo(t,.18,1.10):0,tremer=morre?Math.sin(t*34)*passo(t,0,.10)*(1-passo(t,.25,.63)):0;
    const final=morre?passo(t,.80,1.55):0;
    nucleo.position.set(.055*bal-.22*cede,.49+(anda?.027+.021*Math.cos(f*2):0)-.065*carga+.028*canto-.29*cede,0);
    nucleo.rotation.set(.076*bal-.13*carga+.09*canto+.68*cede,.125*bal+.20*carga-.12*canto,-.10*bal+.14*carga+.71*cede+.039*tremer);
    cabeca.rotation.set(.073*bal+.18*carga-.22*canto+.39*final,-.12*bal-.26*cede,-.14*carga-.30*final);
    boca.scale.y=1+3.85*canto+.25*tremer;
    cajado.rotation.set(-.14*bal-.48*carga+.21*canto+.90*final,-.22*canto+.84*final,.06*bal+.40*carga-.27*canto+.36*final);
    lanterna.material.emissiveIntensity=(luzInicial+.75*carga+(.8+.3*Math.sin(32*t))*canto)*(1-cede);
    lanterna.material.color.copy(corInicial).lerp(corExtinta,cede);
    for(const {s,manto,ramo,ombro,raizes} of lados){
      manto.rotation.set(anda?.14*Math.sin(f-s*.8):.20*carga-.40*canto-.52*cede,0,s*(.11*carga-.22*canto-.24*cede));
      ramo.rotation.set(.08*bal+.18*carga-.27*canto+.33*cede,0,s*.19*final);
      ombro.rotation.set(s*.14*bal+.36*carga-.62*canto-.38*cede,0,s*(.11*carga-.29*canto+.18*final));
      for(const {i,raiz,dedo} of raizes){
        const fase=f+(s===1?0:Math.PI)+i*Math.PI*.67;
        const arco=anda?Math.max(0,Math.sin(fase)):0,passada=anda?Math.cos(fase):0;
        raiz.position.y=.43+.092*arco*arco;
        raiz.rotation.set(.39*passada-.07*canto+(i===0?-.55:-.89)*cede,0,s*(.31*arco-.08*carga-.30*cede));
        dedo.rotation.x=-.45*arco-.18*carga+(i===0?-.62:.49)*final;
      }
    }
    // Só as raízes, o manto e o cajado pousam; as ondas nunca participam do contato.
    if(mov){
      obj.updateWorldMatrix(true,false);
      caixa.setFromObject(nucleo,true);
      const matriz=obj.matrixWorld.elements;
      if(matriz[5]>0)nucleo.position.y+=Math.max(anda?-.023:0,(matriz[13]-caixa.min.y)/matriz[5]);
    }
    ondas.forEach((o,i)=>{
      const progresso=T.MathUtils.clamp((t-.72-i*.15)/.78,0,1);
      o.visible=canta&&progresso>0&&progresso<1;
      o.scale.setScalar(o.visible?.16+.99*progresso:0);
      o.position.set(0,o.visible?.20+.22*i+.21*progresso:0,0);
      o.rotation.x=-Math.PI/2;
      o.material.opacity=o.visible?Math.min(1,progresso*9)*(1-progresso)*.75:0;
    });
  };
}
