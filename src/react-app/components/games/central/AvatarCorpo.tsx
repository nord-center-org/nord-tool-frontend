import { lazy, Suspense, useEffect, useRef, type CSSProperties } from "react";
import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import { converterAvatarEmBase } from "@/react-app/components/avatar/apresentarAvatar3d";
import type { AvatarConfig } from "@/react-app/utils/avatar";
import type { AcaoCorpo } from "@/react-app/utils/games/corpo";
import { desenharCorpo, folhaDoCorpo } from "./sprites";

/** Avatar de corpo inteiro animado (parado respirando, andando ou comemorando), desenhado em canvas. */
type AvatarCorpoProps = {
  config: AvatarConfig; acao?: AcaoCorpo; direcao?: "baixo" | "cima" | "esquerda" | "direita"; altura?: number; rotulo?: string; atraso?: number;
};

function AvatarCorpoClassico({ config, acao = "parado", direcao = "baixo", altura = 96, rotulo, atraso = 0 }: AvatarCorpoProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const largura = Math.round(altura * (32 / 48));
    c.width = Math.round(largura * dpr);
    c.height = Math.round(altura * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const folha = folhaDoCorpo(config, `ui-${JSON.stringify(config)}`);
    let quadro = 0;
    const inicio = performance.now() - atraso * 1000;
    const desenhar = (agora: number) => {
      ctx.clearRect(0, 0, c.width, c.height);
      desenharCorpo(ctx, folha, direcao, acao, (agora - inicio) / 1000, c.width / 2, c.height, c.height);
      quadro = requestAnimationFrame(desenhar);
    };
    quadro = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(quadro);
  }, [config, acao, direcao, altura, atraso]);
  return <canvas ref={ref} role={rotulo ? "img" : undefined} aria-label={rotulo} aria-hidden={rotulo ? undefined : true}
    style={{ width: Math.round(altura * (32 / 48)), height: altura, imageRendering: "pixelated" }} />;
}

const MiniaturaCorpo = lazy(() => import("@/react-app/components/avatar/AvatarMiniatura3D"));

export default function AvatarCorpo(props: AvatarCorpoProps) {
  const modo = useExibicaoAvatar();
  if (modo === "2d") return <AvatarCorpoClassico {...props} />;
  const { altura = 96, rotulo, config } = props;
  const vazio = <span aria-hidden="true" className="block h-full w-full" />;
  return <span className="inline-flex items-end justify-center overflow-hidden" style={{ height: altura, width: Math.round(altura * 2 / 3), "--altura-avatar": altura + "px" } as CSSProperties}
    role={rotulo ? "img" : undefined} aria-label={rotulo} aria-hidden={rotulo ? undefined : true}>
    <Suspense fallback={vazio}>
      <MiniaturaCorpo estudio={converterAvatarEmBase(config)} vista="corpo" className="block w-[var(--altura-avatar)] max-w-none" fallback={vazio} quandoIndisponivel={<AvatarCorpoClassico {...props} rotulo={undefined} />} />
    </Suspense>
  </span>;
}
