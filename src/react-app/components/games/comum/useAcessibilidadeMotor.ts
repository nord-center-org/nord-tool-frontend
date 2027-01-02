import { useCallback, useMemo, useRef } from "react";
import { usePerfilJogo } from "../entrada/usePerfilJogo";

/** Leitura estável nas atualizações do motor: sem acesso ao storage a cada frame. */
export function useAcessibilidadeMotor() {
  const { perfil } = usePerfilJogo();
  const media = useMemo(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"), []);
  const preferencias = useRef(perfil.preferencias);
  preferencias.current = perfil.preferencias;
  return useCallback(() => {
    const sistema = media?.matches ?? false;
    return { movimento: sistema || preferencias.current.menosMovimento, flash: sistema || preferencias.current.menosFlash };
  }, [media]);
}
