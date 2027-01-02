
import * as T from "three";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "@/react-app/components/avatar/baseAvatarBlender";
import { ligarAnimacaoAvatar, poseAnimacaoAvatar, type PoseAvatar } from "@/react-app/components/avatar/animacaoAvatar";
import { visualAvatarCentral } from "./visualAvatarCentral";
import type { criarPersonagem3d } from "./personagemEscritorio3d";
import type { ConfigBaseAvatar } from "../avatar/configBaseAvatar";
import type { PoseNpc, SlugNpc } from "@/react-app/utils/centralEquipe/rotinaNpc";

type Ator=ReturnType<typeof criarPersonagem3d>;
const a=(valor:number):[number,number,number]=>[valor,0,0];

/** Conecta a malha e os pesos oficiais às rotas/gestos já dirigidos pela maquete. */
export async function vestirAvatarNordTool(ator:Ator,slug:SlugNpc,cancelado:()=>boolean){
  return vestirAvatarNaMaquete(ator,visualAvatarCentral(slug).estudio,cancelado);
}

export async function vestirAvatarNaMaquete(ator:Ator,config:ConfigBaseAvatar,cancelado:()=>boolean){
  const legadas:T.Mesh[]=[];
  ator.grupo.traverse(o=>{if(o instanceof T.Mesh)legadas.push(o);});
  await carregarCorpoHumano();
  if(cancelado())return;
  const modelo=montarBaseAvatarBlender(config,false,true);
  try {
    const limites=new T.Box3().setFromObject(modelo.raiz,true);
    const anima=ligarAnimacaoAvatar(modelo.raiz,true);
    if(!anima)throw new Error("Esqueleto do Estúdio indisponível");
    const proporcao=1.83/Math.max(.5,limites.max.y-limites.min.y);
    const suporte=new T.Group();
    suporte.name="Avatar do Estúdio 3D NordTool";
    suporte.scale.setScalar(proporcao);suporte.position.y=-limites.min.y*proporcao;
    modelo.raiz.traverse(o=>{
      if(!(o instanceof T.Mesh))return;
      o.castShadow=false;
      for(const m of Array.isArray(o.material)?o.material:[o.material])m.userData.outlineParameters={visible:false};
    });
    legadas.forEach(o=>{o.visible=false;});
    suporte.add(modelo.raiz);ator.grupo.add(suporte);
    let amostra=-Infinity, anteriorSentar=-1;
    return {
      anima(pose:PoseNpc|undefined,t:number,i:number,trabalho=false) {
        const sentado=T.MathUtils.clamp((.78-ator.tronco.position.y)/.274,0,1);
        // Mantém as poses mais leves quando espera na estação. Caminhada na mesma fase do percurso.
        if(t-amostra>= (pose?.momento==="andando"?37:85) || sentado!==anteriorSentar && (sentado===0||sentado===1)) {
          amostra=t;anteriorSentar=sentado;
          if(pose?.momento==="andando"){
            const p=poseAnimacaoAvatar("caminhada",1.08+(pose.fase??0)*1.08);
            const w=T.MathUtils.smoothstep(pose.passada??1,0,1)*.86;
            const ossos=Object.fromEntries(Object.entries(p.ossos).map(([nome,[x,y,z]])=>[nome,[x*w,y*w,z*w]])) as PoseAvatar["ossos"];
            anima.aplicarPose({ossos});
          } else {
            const virada=ator.cabeca.rotation.y*.77, inclina=ator.tronco.rotation.x*.6;
            const conversa=pose?.momento==="falando";
            const gesto=trabalho?.26+.17*Math.sin(t/185+i):conversa?.16*Math.sin(t/210+i):.045*Math.sin(t/165+i);
            anima.aplicarPose({ossos:{
              root:[0,ator.tronco.rotation.y*.55,0],spine04:[inclina,0,0],head:[ator.cabeca.rotation.x*.55,virada,0],
              "upperleg01.L":a(-1.22*sentado),"upperleg01.R":a(-1.22*sentado),
              "lowerleg01.L":a(1.34*sentado),"lowerleg01.R":a(1.34*sentado),
              "upperarm01.L":a(-.23*sentado-gesto),"upperarm01.R":a(-.23*sentado+gesto),
              "lowerarm01.L":a(-.78*sentado-gesto),"lowerarm01.R":a(-.78*sentado+gesto),
            }});
          }
        }
      },
      dispose(){suporte.removeFromParent();anima.dispose();modelo.dispose();},
    };
  } catch(erro){modelo.dispose();throw erro;}
}
