import { useEffect, useRef, useState } from "react";
import { Download, Monitor, Smartphone } from "lucide-react";

import { noExe } from "@/react-app/utils/appExe";
import { opcoesDeDownload } from "@/react-app/utils/appAndroid";

/**
 * Botão de download ao lado da Lugia, no rodapé do menu (SPEC-40 E005): abre as opções Exe (Windows, canal de
 * testes do develop) e Apk (Android). Some quando não há o que oferecer, como no iPhone ou dentro dos próprios apps.
 */
export default function BotaoDownloadApps() {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const opcoes = opcoesDeDownload(typeof navigator === "undefined" ? undefined : navigator.userAgent, noExe());

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("mousedown", fora); document.removeEventListener("keydown", tecla); };
  }, [aberto]);

  if (opcoes.length === 0) return null;

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        onClick={() => setAberto(a => !a)}
        aria-label="Baixar o NordTool (Exe e Apk)"
        aria-expanded={aberto}
        aria-haspopup="menu"
        title="Baixar o NordTool para Windows ou Android"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
          aberto ? "bg-slate-800 text-white shadow-md" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        <Download className="w-5 h-5" />
      </button>
      {aberto && (
        <div role="menu" aria-label="Baixar o NordTool"
          className="absolute bottom-full right-0 z-50 mb-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-xl animate-entrada">
          {opcoes.map(o => (
            <a key={o.tipo} role="menuitem" href={o.endereco} download={o.tipo === "apk" ? "nordtool.apk" : undefined}
              onClick={() => setAberto(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
              {o.tipo === "exe" ? <Monitor className="h-4 w-4 text-slate-500" /> : <Smartphone className="h-4 w-4 text-slate-500" />}
              <span className="flex flex-col">
                <span className="font-bold">{o.titulo}</span>
                <span className="text-xs text-slate-400">{o.detalhe}</span>
              </span>
            </a>
          ))}
          {opcoes.some(o => o.tipo === "exe") && (
            <p className="px-3 pb-2 pt-1 text-[11px] leading-snug text-slate-400">
              O Exe ainda não tem assinatura: se o Windows avisar, clique em Mais informações e Executar assim mesmo.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
