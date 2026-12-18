
import type { AvatarConfig } from "@/react-app/utils/avatar";
import { CAMPOS_CORPO, CAMPOS_ROSTO, type AvatarConfigEstudio } from "@/react-app/utils/avatarEstudio";
import { lerConfigBaseAvatar, type ConfigBaseAvatar } from "./configBaseAvatar";

export type AvatarParaApresentacao=AvatarConfig & Pick<AvatarConfigEstudio,"estiloRoupa"|"corRoupa"|"calcado"|"corCalca"> & {cabeloEstudio?:string};

/** Mapeia o perfil clássico para a configuração oficial do Estúdio; não gera outra malha. */
export function converterAvatarEmBase(config:AvatarParaApresentacao):ConfigBaseAvatar {
  const medidasOriginais=config as unknown as Readonly<Record<string,unknown>>;
  return lerConfigBaseAvatar(JSON.stringify({
    medidas:Object.fromEntries([...CAMPOS_CORPO,...CAMPOS_ROSTO].map(k=>[k,medidasOriginais[k]])),
    aparencia:{...config,estiloRoupa:config.estiloRoupa??"casual",calcado:config.calcado??"casual"},
    pele:config.pele,roupa:config.corRoupa??"original",fundo:config.fundo,cabelo:config.cabeloEstudio??config.cabelo,corCabelo:config.corCabelo,
  }));
}

export function lerPerfilAvatarNaHome(config:AvatarParaApresentacao,idProprio?:number):ConfigBaseAvatar {
  if(idProprio!==undefined) {
    try {
      const salvo=localStorage.getItem("nord-avatar-estudio-blender-v2:"+idProprio);
      if(salvo) {
        const perfil=lerConfigBaseAvatar(salvo);
        const vesteCima=perfil.aparencia.pecaCima && perfil.aparencia.pecaCima!=="nenhuma";
        return { ...perfil, aparencia:{...perfil.aparencia,
          ...(!vesteCima && (!perfil.aparencia.estiloRoupa || perfil.aparencia.pecaCima==="nenhuma")
            ? {estiloRoupa:"casual",pecaCima:"camiseta"} : {})
        }};
      }
    } catch { /* Sem armazenamento: preserva o perfil existente. */ }
  }
  return converterAvatarEmBase(config);
}
