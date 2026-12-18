
import { avatarPadrao } from "@/react-app/utils/avatar";
import { converterAvatarEmBase, type AvatarParaApresentacao } from "@/react-app/components/avatar/apresentarAvatar3d";

type Visual = Partial<AvatarParaApresentacao>;
const VISUAIS: Readonly<Record<string, Visual>> = {
  rodolfo:          { pele:"p3", cabelo:"topete", corCabelo:"castanho", corRoupa:"areia", corCalca:"jeans", barba:"nenhuma" },
  "livia-guedes":   { pele:"p4", cabelo:"coque", corCabelo:"preto", corRoupa:"grafite", corCalca:"jeans", tracos:"feminino", acessorio:"lapis", barba:"nenhuma" },
  "helena-cifra":   { pele:"p2", cabelo:"longo", corCabelo:"loiro", corRoupa:"azul", corCalca:"caqui", tracos:"feminino", acessorio:"oculos", barba:"nenhuma" },
  "bento-vilar":    { pele:"p3", cabelo:"curto", corCabelo:"preto", corRoupa:"grafite", corCalca:"preta", barba:"nenhuma" },
  "tomas-nogueira": { pele:"p4", cabelo:"topete", corCabelo:"castanho", corRoupa:"verde", corCalca:"caqui", barba:"rala" },
  "clara-sampaio":  { pele:"p2", cabelo:"curto", corCabelo:"ruivo", corRoupa:"areia", corCalca:"jeans", tracos:"feminino", acessorio:"oculos", barba:"nenhuma" },
};
/** Personagens ilustrativos, com a mesma direção visual na maquete, Lista e crachá. */
export function visualAvatarCentral(slug:string,cargo?:string) {
  const seed = Array.from(slug).reduce((v,c)=>(v*31+c.charCodeAt(0))%10007,1);
  const avatar:AvatarParaApresentacao={...avatarPadrao(seed,cargo),capacete:false,estiloRoupa:"casual",calcado:"casual",
    detalhe:"nenhum", ...VISUAIS[slug]};
  return { avatar, estudio:converterAvatarEmBase(avatar) };
}
