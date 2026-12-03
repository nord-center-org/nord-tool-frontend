import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, PlusSquare, Share, Smartphone, X } from "lucide-react";

/**
 * "Instalar no iPhone": o iPhone não instala APK, mas põe o NordTool na Tela de Início pelo Safari. Aberto pelo
 * ícone, ele ocupa a tela toda, recebe os avisos e se atualiza sozinho (cada abertura carrega a versão publicada).
 */
export default function InstalarIphone() {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        title="Pôr o NordTool na Tela de Início do iPhone"
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:text-slate-900"
      >
        <Smartphone className="w-4 h-4" aria-hidden="true" />
        <span>Instalar no iPhone</span>
      </button>

      {aberto && createPortal(
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/50 sm:items-center" onClick={() => setAberto(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Instalar o NordTool no iPhone"
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl animate-aparecer sm:rounded-3xl"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Instalar no iPhone</h2>
                <p className="text-sm text-slate-500">Leva 3 toques e não ocupa espaço.</p>
              </div>
              <button type="button" onClick={() => setAberto(false)} aria-label="Fechar" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">1</span>
                <span>Abra o NordTool no <strong>Safari</strong> (em outro navegador a opção pode não aparecer).</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">2</span>
                <span>Toque em <Share className="inline w-4 h-4 align-text-bottom" aria-label="Compartilhar" /> <strong>Compartilhar</strong>, na barra do Safari.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">3</span>
                <span>Escolha <PlusSquare className="inline w-4 h-4 align-text-bottom" aria-hidden="true" /> <strong>Adicionar à Tela de Início</strong> e toque em <strong>Adicionar</strong>.</span>
              </li>
            </ol>

            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
              <p>Pelo ícone, o NordTool abre em tela cheia, como um app, e já vem sempre na versão mais nova.</p>
              <p className="flex items-start gap-2">
                <Bell className="mt-0.5 w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Para receber os avisos no iPhone (iOS 16.4 ou mais novo), abra pelo ícone e ative as notificações em Configurações.</span>
              </p>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
