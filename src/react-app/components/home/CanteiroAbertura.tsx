import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { DataComemorativa } from "@/react-app/utils/avatar";
import type { Periodo } from "@/react-app/utils/cena";
import { cenarioDoDia, type CenarioCanteiro } from "./cenariosCanteiro";
import "./CanteiroAbertura.css";

export default function CanteiroAbertura({ periodo, publico = false, tema = null, fallback, cenario = cenarioDoDia(), passagem = 0, semAtores = false, piso }: {
  periodo: Periodo;
  publico?: boolean;
  tema?: DataComemorativa | null;
  fallback?: ReactNode;
  cenario?: CenarioCanteiro;
  passagem?: number;
  semAtores?: boolean;
  piso?: RefObject<HTMLDivElement | null>;
}) {
  const exibicao=useExibicaoAvatar();
  const quadro = useRef<HTMLDivElement>(null);
  const acao = useRef<{ passar: (n: number) => void } | null>(null);
  const ultimaPassagem = useRef(0);
  useEffect(() => {
    ultimaPassagem.current = passagem;
    if (passagem > 0) acao.current?.passar(passagem);
  }, [passagem]);
  const [estado, setEstado] = useState<"carregando" | "3d" | "fallback">("carregando");
  const ativo = estado === "3d";
  useEffect(() => {
    let vivo = true;
    let desmontar = () => {};
    let retry: number | undefined;
    let falhas = 0;
    function cancelarRetry() {
      if (retry !== undefined) window.clearTimeout(retry);
      retry = undefined;
    }
    function limparModelo() {
      const limpar = desmontar;
      desmontar = () => {};
      limpar();
    }
    function agendarRetry() {
      if (!vivo) return;
      setEstado("fallback");
      if (retry !== undefined) return;
      const espera = Math.min(15_000, 1000 * 2 ** Math.min(falhas++, 4));
      retry = window.setTimeout(() => {
        retry = undefined;
        limparModelo();
        void iniciar();
      }, espera);
    }
    async function iniciar() {
      try {
        const { montarObra3d }=await import("./montarObra3d");
        if(!semAtores&&exibicao==="3d")await import("../avatar/baseAvatarBlender").then(m=>m.carregarCorpoHumano()).catch(()=>{});
        if (!vivo || !quadro.current) return;
        const modelo = montarObra3d(quadro.current, periodo, publico, tema, cenario, semAtores, piso?.current);
        acao.current = modelo;
        const perder = (ev: Event) => { ev.preventDefault(); agendarRetry(); };
        const recuperar = () => {
          if (!vivo || acao.current !== modelo) return;
          cancelarRetry();
          falhas = 0;
          setEstado("3d");
        };
        desmontar = () => {
          modelo.canvas.removeEventListener("webglcontextlost", perder);
          modelo.canvas.removeEventListener("webglcontextrestored", recuperar);
          if (acao.current === modelo) acao.current = null;
          modelo.dispose();
        };
        modelo.canvas.addEventListener("webglcontextlost", perder);
        modelo.canvas.addEventListener("webglcontextrestored", recuperar);
        if (ultimaPassagem.current > 0) modelo.passar(ultimaPassagem.current);
        cancelarRetry();
        falhas = 0;
        setEstado("3d");
      } catch (erro) {
        if (import.meta.env.DEV) console.error("Não foi possível montar o canteiro 3D.", erro);
        if (vivo) {
          limparModelo();
          agendarRetry();
        }
      }
    }
    void iniciar();
    return () => { vivo = false; cancelarRetry(); limparModelo(); };
  }, [periodo, publico, tema, cenario, exibicao, semAtores, piso]);
  return (
    <div className={`nt-obra-stage ${ativo ? "nt-obra-webgl" : ""}`} aria-hidden="true" data-canteiro-periodo={periodo} data-cenario-id={cenario.id} data-canteiro={estado}>
      {fallback && estado === "fallback" && <div className="nt-obra-fallback">{fallback}</div>}
      <div className="nt-obra-canvas" ref={quadro} />
      <div className="nt-obra-luz" />
    </div>
  );
}
