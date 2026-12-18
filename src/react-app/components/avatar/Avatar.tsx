import { lazy, Suspense, useId, useMemo } from "react";
import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import { lerPerfilAvatarNaHome } from "./apresentarAvatar3d";

import type { AvatarConfig, DataComemorativa } from "@/react-app/utils/avatar";
import { LADO, diferenca, emRetangulos, montarGrade, type Segurando } from "@/react-app/utils/avatarPixel";
import "./Avatar.css";

interface AvatarProps {
  config: AvatarConfig;
  /** Tema da data comemorativa a vestir (null = roupa normal). */
  tema?: DataComemorativa | null;
  tamanho?: number;
  idUsuario?: number;
  /** Nome para leitores de tela; sem nome o desenho é decorativo. */
  rotulo?: string;
  className?: string;
  /** Pisca e respira (home, editor). Miniaturas ficam paradas. */
  animado?: boolean;
  /** Atraso da animação (s), para uma equipe não piscar toda junta. */
  atraso?: number;
  /** Sem o quadro de fundo (o boneco "solto", como o mascote do login). */
  semFundo?: boolean;
  /** v3: algo na mão (o porta-voz das novidades). */
  segurando?: Segurando | null;
}

/** Avatar em pixel art 32×32 desenhado em SVG (nítido em qualquer tamanho). */
export function AvatarClassico({ config, tema = null, tamanho = 64, rotulo, className, animado = false, atraso = 0, semFundo = false, segurando = null }: AvatarProps) {
  const id = useId().replace(/:/g, "");
  const { corpo, piscada } = useMemo(() => {
    const aberto = montarGrade(config, tema, false, semFundo, segurando);
    return {
      corpo: emRetangulos(aberto),
      piscada: animado ? emRetangulos(diferenca(aberto, montarGrade(config, tema, true, semFundo, segurando))) : [],
    };
  }, [config, tema, animado, semFundo, segurando]);
  // Quem passa altura pela classe (ex.: h-12 sm:h-16) manda no tamanho.
  const temMedida = /(^|\s)(sm:|md:)?h-/.test(className ?? "");

  return (
    <svg viewBox={`0 0 ${LADO} ${LADO}`} width={temMedida ? undefined : tamanho} height={temMedida ? undefined : tamanho} shapeRendering="crispEdges"
      className={`${animado ? "nt-avatar-vivo" : ""} ${className ?? ""}`} style={animado ? { animationDelay: `${atraso}s` } : undefined}
      role={rotulo ? "img" : undefined} aria-label={rotulo} aria-hidden={rotulo ? undefined : true}>
      <defs><clipPath id={`av-${id}`}><rect width={LADO} height={LADO} rx={semFundo ? 0 : 7} /></clipPath></defs>
      <g clipPath={`url(#av-${id})`}>
        {corpo.map(r => <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.cor} />)}
        {piscada.length > 0 && (
          <g className="nt-avatar-piscada" style={{ animationDelay: `${atraso + 1.3}s` }}>
            {piscada.map(r => <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.cor} />)}
          </g>
        )}
      </g>
    </svg>
  );
}

const MiniaturaOficial = lazy(() => import("./AvatarMiniatura3D"));

/** Respeita o modo global apenas ao exibir; o editor clássico continua editando seu próprio desenho. */
export default function Avatar(props: AvatarProps) {
  const modo = useExibicaoAvatar();
  if (modo === "2d") return <AvatarClassico {...props} />;
  const { config, idUsuario, tamanho = 64, rotulo, className, semFundo = false } = props;
  const temMedida = /(^|\s)(sm:|md:)?h-/.test(className ?? "");
  const classe = className?.split("[image-rendering:pixelated]").join("") ?? "";
  const vazio = <span className="block aspect-square w-full" aria-hidden="true" />;
  return (
    <span className={`inline-block shrink-0 overflow-hidden ${semFundo ? "" : "rounded-[20%] bg-slate-100"} ${classe}`}
      style={temMedida ? { aspectRatio: "1" } : { width: tamanho, height: tamanho }} role={rotulo ? "img" : undefined}
      aria-label={rotulo} aria-hidden={rotulo ? undefined : true}>
      <Suspense fallback={vazio}>
        <MiniaturaOficial estudio={lerPerfilAvatarNaHome(config, idUsuario)} vista="rosto" className="block w-full" fallback={vazio} quandoIndisponivel={<AvatarClassico {...props} rotulo={undefined} />} />
      </Suspense>
    </span>
  );
}
