import { useLayoutEffect, useRef, type RefObject } from "react";
import { prepararMontagem, TEMPO_SOLTURA, TEMPO_MONTAGEM } from "./montagemNordTool";

/** O próprio h1 inicia o movimento; o canteiro não é desmontado até a última peça. */
export function useLogoDeEntrada(
  logo: RefObject<HTMLHeadingElement | null>,
  montagem: RefObject<HTMLCanvasElement | null>,
  ativo: boolean,
  concluir?: () => void,
) {
  const ultimaConclusao = useRef(concluir);
  useLayoutEffect(() => { ultimaConclusao.current = concluir; }, [concluir]);
  useLayoutEffect(() => {
    if (!ativo) return;
    const titulo = logo.current, canvas = montagem.current;
    if (!titulo || !canvas) { ultimaConclusao.current?.(); return; }
    let terminou = false;
    let soltou = false;
    let quadro = 0;
    const finalizar = () => {
      if (terminou) return;
      terminou = true;
      ultimaConclusao.current?.();
    };
    const pular = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); finalizar(); }
    };
    window.addEventListener("keydown", pular);
    const primeiroQuadro = requestAnimationFrame(() => {
      const caixa = titulo.getBoundingClientRect();
      if (caixa.top < 0 || caixa.bottom > window.innerHeight) {
        titulo.scrollIntoView({ block: "center", behavior: "instant" });
      }
      quadro = requestAnimationFrame(() => {
        if (terminou) return;
        const r = titulo.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) { finalizar(); return; }
        let desenhar: ReturnType<typeof prepararMontagem>;
        try { desenhar = prepararMontagem(canvas, titulo); }
        catch { finalizar(); return; }
        if (!desenhar) { finalizar(); return; }
        const inicio = performance.now();
        const frame = (agora: number) => {
          if (terminou) return;
          const tempo = agora - inicio;
          if (!soltou && tempo >= TEMPO_SOLTURA) {
            soltou = true;
            titulo.classList.add("nt-logo-solto");
          }
          desenhar?.(tempo);
          if (tempo < TEMPO_MONTAGEM) quadro = requestAnimationFrame(frame);
          else finalizar();
        };
        quadro = requestAnimationFrame(frame);
      });
    });
    const limite = window.setTimeout(finalizar, TEMPO_MONTAGEM + 250);
    return () => {
      terminou = true;
      window.clearTimeout(limite);
      cancelAnimationFrame(primeiroQuadro);
      cancelAnimationFrame(quadro);
      titulo.classList.remove("nt-logo-solto");
      window.removeEventListener("keydown", pular);
    };
  }, [ativo, logo, montagem]);
}
