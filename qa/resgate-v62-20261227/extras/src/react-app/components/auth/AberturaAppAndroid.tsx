import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router";
import TelaPublica from "./TelaPublica";
import { CHAVE_ABERTURA_APP, deveTocarAberturaApp } from "@/react-app/utils/appAndroid";

const SAIDA_MS = 380;

function precisaTocar(caminho: string): boolean {
  if (typeof window === "undefined") return false;
  let jaTocou = false;
  try { jaTocou = window.sessionStorage.getItem(CHAVE_ABERTURA_APP) === "1"; } catch { /* sem armazenamento: toca */ }
  // Só no desenvolvimento: ?aberturaApp mostra a abertura no navegador comum, para conferir sem o celular.
  const forcar = import.meta.env.DEV && new URLSearchParams(window.location.search).has("aberturaApp");
  const reduzir = !forcar && (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  const agente = forcar ? "NordToolAndroid/dev" : navigator.userAgent;
  return deveTocarAberturaApp(agente, jaTocou, reduzir, caminho);
}

/**
 * Abertura do app Android: a mesma animação do login (as letras do NordTool se soltam e o prédio se monta) toca
 * quando o app é aberto, já que no app a pessoa entra direto. O NordTool carrega por baixo e aparece quando a
 * montagem termina. Um toque na tela pula.
 */
export default function AberturaAppAndroid() {
  const { pathname } = useLocation();
  const [estado, setEstado] = useState<"tocando" | "saindo" | "fim">(() => (precisaTocar(pathname) ? "tocando" : "fim"));

  useEffect(() => {
    if (estado === "fim") return;
    try { window.sessionStorage.setItem(CHAVE_ABERTURA_APP, "1"); } catch { /* sem armazenamento */ }
  }, [estado]);

  useEffect(() => {
    if (estado !== "saindo") return;
    const t = window.setTimeout(() => setEstado("fim"), SAIDA_MS);
    return () => window.clearTimeout(t);
  }, [estado]);

  const encerrar = useCallback(() => setEstado(e => (e === "tocando" ? "saindo" : e)), []);

  if (estado === "fim") return null;
  return (
    <div className="fixed inset-0 z-[300] overflow-hidden" onPointerDown={encerrar}
      style={{ opacity: estado === "saindo" ? 0 : 1, transition: `opacity ${SAIDA_MS}ms ease`, pointerEvents: estado === "saindo" ? "none" : "auto" }}>
      <TelaPublica subtitulo="Abrindo o NordTool" semAvatar aoEncerrarAbertura={encerrar}>{null}</TelaPublica>
    </div>
  );
}
