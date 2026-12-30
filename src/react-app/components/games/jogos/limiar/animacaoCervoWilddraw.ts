import * as T from "three";
import type { MovimentoMob } from "./tiposAnimacaoMobWilddraw.ts";

export const TEMPOS_CERVO={Caminhada:1.38,Ataque:1.90,Morte:2.18} as const;
const ss=(x:number,a:number,b:number)=>T.MathUtils.smoothstep(x,a,b);
const pulso=(t:number,a:number,b:number,c:number,d:number)=>ss(t,a,b)*(1-ss(t,c,d));

export function controlarCervo(obj:T.Group){
  const p=(n:string)=>obj.getObjectByName("cervo:"+n)!;
  const peito=p("peito"),pescoco=p("pescoco"),cabeca=p("cabeca");
  if(!peito||!pescoco||!cabeca)return undefined;
  const coracao=p("coracao") as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const brilho=coracao.material.emissiveIntensity,brasa=coracao.material.color.clone(),cinza=new T.Color("#443b2d");
  const caixa=new T.Box3();
  const lados=[-1,1].map(s=>({s,orelha:p("orelha:"+s),galhada:p("galhada:"+s),
    pernas:[0,1].map(i=>({i,coxa:p("coxa:"+s+":"+i),jarrete:p("jarrete:"+s+":"+i),casco:p("casco:"+s+":"+i)}))}));
  return (mov:MovimentoMob|undefined,tempo=0)=>{
    const t=Math.max(0,tempo),anda=mov==="Caminhada",ataca=mov==="Ataque",morre=mov==="Morte";
    const f=t*Math.PI*2/TEMPOS_CERVO.Caminhada,ciclo=anda?Math.sin(f):0;
    const ergue=ataca?pulso(t,.09,.55,.63,.89):0;
    const chifra=ataca?pulso(t,.62,.84,.98,1.67):0;
    const recua=ataca?pulso(t,0,.22,.49,.79):0;
    const tropeça=morre?pulso(t,0,.20,.23,.56):0;
    const ajoelha=morre?ss(t,.29,.91):0,flanco=morre?ss(t,.79,1.68):0;
    const tremor=morre?Math.sin(22*(t-1.25))*pulso(t,1.25,1.38,1.58,2.18):0;
    peito.position.set(.044*ciclo-.25*flanco,1.12+(anda?.028*Math.cos(2*f):0)+.16*ergue-.16*chifra-.59*ajoelha-.25*flanco,-.24-.15*recua+.39*chifra+.19*ajoelha);
    peito.rotation.set(.043*ciclo-.37*ergue+.27*chifra-.088*tropeça+.24*ajoelha-.41*flanco,.062*ciclo+.08*tropeça,.076*ciclo-.12*tropeça+1.44*flanco);
    pescoco.rotation.set(.079*(anda?Math.sin(2*f-.64):0)-.23*ergue+.55*chifra+.29*ajoelha+.064*tremor,-.10*ciclo-1.06*flanco,-.17*flanco);
    cabeca.rotation.set(.12*ciclo-.14*ergue+.33*chifra+.31*ajoelha-.22*flanco,-.14*ciclo+.16*flanco,-.06*ciclo+.23*flanco);
    coracao.material.emissiveIntensity=(brilho+1.45*ergue+.36*chifra+.18*tropeça)*(1-ss(t*(morre?1:0),.29,1.60));
    coracao.material.color.copy(brasa).lerp(cinza,flanco);
    for(const {s,orelha,galhada,pernas} of lados){
      orelha.rotation.set(.12*(anda?Math.sin(2*f-s*.64):0)-.31*ergue+.21*chifra+.44*flanco,s*.41*flanco,s*(.18*ergue-.21*chifra)+.12*tremor);
      galhada.rotation.set(.11*ciclo-.07*ergue+.12*chifra+.20*flanco+.082*tremor,0,s*.027*tremor);
      for(const {i,coxa,jarrete,casco} of pernas){
        const fase=f+(s===-1?Math.PI:0)+(i===0?0:Math.PI*.41);
        const arco=anda?Math.max(0,Math.sin(fase)):0,passo=anda?Math.cos(fase):0;
        const dobra=i===0?1-.52*flanco:1;
        coxa.rotation.set(.34*passo-.19*arco+(i===1?-.64:.43)*ergue+(i===1?-.34:.27)*chifra
          +(i===1?.70:-.55)*ajoelha*dobra-.39*flanco, s*(.11*tropeça+.76*flanco),s*(.12*arco-.18*ajoelha+.13*flanco));
        jarrete.rotation.x=.63*arco+.96*ergue*(i===1?1:0)+.21*chifra+(i===1?1.37:.72)*ajoelha*dobra+.46*flanco;
        casco.rotation.set(-.31*arco+.12*passo-.51*ergue*(i===1?1:0)-.51*ajoelha*dobra-.14*flanco,0,s*.16*flanco);
      }
    }
    if(mov){
      obj.updateWorldMatrix(true,false);
      caixa.setFromObject(peito,true);
      const matriz=obj.matrixWorld.elements;
      if(matriz[5]>0)peito.position.y+=Math.max(anda?-.03:0,(matriz[13]-caixa.min.y-.011*matriz[5])/matriz[5]);
    }
  };
}
