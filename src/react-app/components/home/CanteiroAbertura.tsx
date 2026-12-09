import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DataComemorativa } from "@/react-app/utils/avatar";
import type { Periodo } from "@/react-app/utils/cena";
import { cenarioDoDia, type CenarioCanteiro } from "./cenariosCanteiro";
import "./CanteiroAbertura.css";

export default function CanteiroAbertura({ periodo, publico = false, tema = null, fallback, cenario = cenarioDoDia(), passagem = 0, reduzirMovimento = false }: {
  periodo: Periodo;
  publico?: boolean;
  tema?: DataComemorativa | null;
  fallback?: ReactNode;
  cenario?: CenarioCanteiro;
  passagem?: number;
  reduzirMovimento?: boolean;
}) {
  const quadro = useRef<HTMLDivElement>(null);
  const acao = useRef<{ passar: (n: number) => void } | null>(null);
  const ultimaPassagem = useRef(0);
  useEffect(() => {
    ultimaPassagem.current = passagem;
    if (passagem > 0) acao.current?.passar(passagem);
  }, [passagem]);
  const [ativo, setAtivo] = useState(false);
  useEffect(() => {
    if (reduzirMovimento) { setAtivo(false); return; }
    let vivo = true;
    let desmontar = () => {};
    async function iniciar() {
      try {
        const { montarObra3d } = await import("./montarObra3d");
        if (!vivo || !quadro.current) return;
        const modelo = montarObra3d(quadro.current, periodo, publico, tema, cenario);
        acao.current = modelo;
        if (ultimaPassagem.current > 0) modelo.passar(ultimaPassagem.current);
        const perder = (ev: Event) => { ev.preventDefault(); setAtivo(false); };
        modelo.canvas.addEventListener("webglcontextlost", perder);
        const recuperar = () => { if (vivo) setAtivo(true); };
        modelo.canvas.addEventListener("webglcontextrestored", recuperar);
        desmontar = () => {
          modelo.canvas.removeEventListener("webglcontextlost", perder);
          modelo.canvas.removeEventListener("webglcontextrestored", recuperar);
          if (acao.current === modelo) acao.current = null;
          modelo.dispose();
        };
        setAtivo(true);
      } catch (erro) {
        if (import.meta.env.DEV) console.error("Não foi possível montar o canteiro 3D.", erro);
        if (vivo) setAtivo(false);
      }
    }
    void iniciar();
    return () => { vivo = false; desmontar(); };
  }, [periodo, publico, tema, cenario, reduzirMovimento]);
  return (
    <div className={`nt-obra-stage ${ativo ? "nt-obra-webgl" : ""}`} aria-hidden="true" data-movimento-reduzido={reduzirMovimento || undefined} data-canteiro-periodo={periodo} data-cenario-id={cenario.id} data-canteiro={ativo ? "3d" : "fallback"}>
      {fallback && !ativo && <div className="nt-obra-fallback">{fallback}</div>}
      <div className="nt-obra-canvas" ref={quadro} />
      <div className="nt-obra-luz" />
    </div>
  );
}
