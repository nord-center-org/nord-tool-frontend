import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import Avatar from "@/react-app/components/avatar/Avatar";
import { lazy, Suspense } from "react";
import { converterAvatarEmBase } from "@/react-app/components/avatar/apresentarAvatar3d";
import { FUNCOES, PELES, avatarPadrao, tom, type AvatarConfig, type DataComemorativa } from "@/react-app/utils/avatar";
import "./TelaPublica.css";

export type Humor = "normal" | "tapando" | "espiando" | "triste" | "feliz";
const AvatarMiniatura3D=lazy(()=>import("@/react-app/components/avatar/AvatarMiniatura3D"));
const BASE: AvatarConfig = {
  ...avatarPadrao(1),
  pele: "p4", cabelo: "curto", corCabelo: "castanho", olhos: "normal", boca: "sorriso", barba: "nenhuma", sobrancelha: "normal",
  corOlhos: "castanho", acessorio: "nenhum", detalhe: "nenhum", corCapacete: "funcao", funcao: "engenheiro", capacete: true, fundo: "azul", datas: true,
};

/** Prévia 3D do mascote fictício: reage ao login sem depender de nenhum perfil. */
export default function Mascote({ humor, tema }: { humor: Humor; tema: DataComemorativa | null }) {
  const exibicao=useExibicaoAvatar();
  const config: AvatarConfig = {
    ...BASE,
    boca: humor === "triste" ? "seria" : humor === "feliz" ? "aberta" : "sorriso",
    olhos: humor === "feliz" ? "feliz" : humor === "espiando" ? "piscando" : "normal",
    corCapacete: tema==="natal"?"vermelho":BASE.corCapacete,
  };
  const estudo=converterAvatarEmBase(config);
  const pele=PELES[config.pele], camisa=FUNCOES[config.funcao].camisa;
  const maos=humor==="tapando"||humor==="espiando";
  const fallback=<span aria-hidden="true" className="block h-24 w-24" />;
  return (
    <div aria-label="Mascote do NordTool" role="img" className={`relative h-24 w-24 ${humor === "feliz" ? "nt-comemora" : humor === "triste" ? "nt-nega" : ""}`}>
      {exibicao==="2d"?<Avatar config={config} tema={tema} tamanho={96} semFundo animado />:<Suspense fallback={fallback}>
        <AvatarMiniatura3D estudio={estudo} vista="rosto" fallback={fallback}
          className="block h-24 w-24 object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.35)]" />
      </Suspense>}
      <svg viewBox="0 0 96 96" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {[false,true].map((direita,i)=><g key={i} className="nt-mao" style={{
          transform:`translateY(${maos ? (direita&&humor==="espiando"?15:0) : 49}px)`,
          opacity:maos?1:0,
        }}>
          <g transform={direita?"translate(96 0) scale(-1 1)":undefined}>
            <path d="M30 97 L34 57" stroke={camisa} strokeWidth="11" strokeLinecap="round" />
            <path d="M31 60 Q30 53 33 49 L39 43 Q42 41 43 45 Q45 42 47 45 L47 49 Q47 55 42 60 L39 62 Z"
              fill={pele} stroke={tom(pele,-.30)} strokeWidth="1" strokeLinejoin="round" />
          </g>
        </g>)}
      </svg>
    </div>
  );
}
