import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { AuthContext } from "@/react-app/hooks/useAuth";
import { aoMudarPreferencias, carregarPreferencias, preferenciasPadrao } from "@/react-app/utils/games/preferenciasGames";

/** Preferências visuais da conta local, sem compartilhar estado/pontuação nem acessar armazenamento por frame. */
export function useAcessibilidadeMotor() {
  const conta = useContext(AuthContext)?.usuario?.id;
  const media = useMemo(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"), []);
  const preferencias = useRef(preferenciasPadrao(false));
  const titular = useRef(conta);
  if (titular.current !== conta) { titular.current = conta; preferencias.current = preferenciasPadrao(false); }
  useEffect(() => {
    preferencias.current = conta == null ? preferenciasPadrao(false) : carregarPreferencias(conta);
    if (conta == null) return;
    return aoMudarPreferencias(conta, p => { preferencias.current = p; });
  }, [conta]);
  return useCallback(() => {
    const sistema = media?.matches ?? false;
    return { movimento: sistema || preferencias.current.menosMovimento, flash: sistema || preferencias.current.menosFlash };
  }, [media]);
}
