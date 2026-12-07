import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";

const Drumcam = lazy(() => import("./DrumcamRepertorio"));
const Contexto = createContext<((el: HTMLElement | null) => void) | null>(null);

/** O mesmo compositor continua montado enquanto se navega dentro da sessão autenticada. */
export function GravacaoEstudioProvider({ children }: { children: ReactNode }) {
  const [host] = useState(() => document.createElement("div"));
  const [encaixe, setEncaixe] = useState<HTMLElement | null>(null);
  const [ativa, setAtiva] = useState(false);
  const encaixar = useCallback((el: HTMLElement | null) => setEncaixe(el), []);

  useLayoutEffect(() => {
    if (encaixe) encaixe.appendChild(host);
    else host.remove();
    return () => host.remove();
  }, [encaixe, host]);

  useEffect(() => {
    if (!ativa) return;
    const aoSair = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true; };
    window.addEventListener("beforeunload", aoSair);
    let vivo = true;
    let wake: WakeLockSentinel | undefined;
    const pedirTela = () => {
      if (document.visibilityState !== "visible" || (wake && !wake.released)) return;
      void navigator.wakeLock?.request("screen").then(w => { if (vivo) wake = w; else void w.release(); }).catch(() => undefined);
    };
    pedirTela();
    document.addEventListener("visibilitychange", pedirTela);
    return () => {
      vivo = false;
      void wake?.release().catch(() => undefined);
      window.removeEventListener("beforeunload", aoSair);
      document.removeEventListener("visibilitychange", pedirTela);
    };
  }, [ativa]);

  return <Contexto.Provider value={encaixar}>
    {children}
    {ativa && !encaixe && <div role="status" className="fixed bottom-20 left-1/2 z-[75] -translate-x-1/2 rounded-lg bg-red-700 px-3 py-2 text-sm font-bold text-white shadow-xl">
      <Link to="/gestao/repertorio?aba=gravacao" className="underline">Estúdio ativo · voltar à gravação</Link>
    </div>}
    {(encaixe || ativa) && createPortal(<Suspense fallback={<p role="status" className="p-4 text-sm">Abrindo a gravação…</p>}><Drumcam aoMudarGravacao={setAtiva} /></Suspense>, host)}
  </Contexto.Provider>;
}

export function EncaixeGravacaoEstudio() {
  const ref = useContext(Contexto);
  return <div ref={ref} data-tema-fixo />;
}
