import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import Avatar from "@/react-app/components/avatar/Avatar";
import { lazy, Suspense } from "react";
const AvatarMiniatura3D=lazy(()=>import("@/react-app/components/avatar/AvatarMiniatura3D"));
import { visualAvatarCentral } from "./visualAvatarCentral";
import type { IntegranteCentral } from "@/react-app/services/CentralEquipeService";
import { poseDoAvatar, type Estado } from "@/react-app/utils/centralEquipe/cenas";

type Props={integrante:IntegranteCentral;estado:Estado;animar:boolean;concluiu?:boolean;espelhar?:boolean};
export default function TeamCharacterSprite(props:Props){
  const exibicao=useExibicaoAvatar();
  const { avatar, estudio }=visualAvatarCentral(props.integrante.slug,props.integrante.cargo);
  const pose=poseDoAvatar(props.estado,props.concluiu);
  return <span className="ce-avatar ce-avatar-estudio" data-espelhar={props.espelhar} data-pose={pose} data-anima={props.animar} aria-hidden="true">
    {exibicao==="2d"?<Avatar config={avatar} tamanho={160} semFundo animado={props.animar} className="ce-boneco ce-boneco-oficial" />:
      <Suspense fallback={null}><AvatarMiniatura3D estudio={estudio} vista="busto" className="ce-boneco ce-boneco-oficial" /></Suspense>}
  </span>;
}
