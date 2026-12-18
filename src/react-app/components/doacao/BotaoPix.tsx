import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, HeartHandshake, X } from "lucide-react";
import QrCode from "@/react-app/components/games/central/QrCode";
import { doacaoPixService, EVENTO_PIX } from "@/react-app/services/DoacaoPixService";
import { CHAVE_AVISO_PIX, codigoPix, type DadosPix } from "@/react-app/utils/pix";

/** FUNC-22: botãozinho debaixo do SAC, em todas as telas, só quando o administrador cadastrou o Pix. */
export default function BotaoPix({ oculto = false }: { oculto?: boolean }) {
  const [pix, setPix] = useState<DadosPix | null>(null);
  const [aberto, setAberto] = useState(false);
  const [aviso, setAviso] = useState(false);
  const [copiado, setCopiado] = useState<"chave" | "codigo" | null>(null);
  const caixa = useRef<HTMLDivElement>(null);

  const carregar = useCallback(() => { doacaoPixService.buscar().then(p => setPix(p?.chave ? p : null)).catch(() => setPix(null)); }, []);
  useEffect(() => {
    carregar();
    window.addEventListener(EVENTO_PIX, carregar);
    return () => window.removeEventListener(EVENTO_PIX, carregar);
  }, [carregar]);

  // "Contribua com o projeto": discreto, uma vez por sessão, alguns segundos depois de entrar.
  useEffect(() => {
    if (!pix) return;
    let jaViu = false;
    try { jaViu = sessionStorage.getItem(CHAVE_AVISO_PIX) === "1"; } catch { /* sem armazenamento: mostra */ }
    if (jaViu) return;
    const t = window.setTimeout(() => {
      setAviso(true);
      try { sessionStorage.setItem(CHAVE_AVISO_PIX, "1"); } catch { /* ignora */ }
    }, 4000);
    return () => window.clearTimeout(t);
  }, [pix]);

  useEffect(() => {
    if (!aviso || aberto) return;
    const t = window.setTimeout(() => setAviso(false), 6000);
    return () => window.clearTimeout(t);
  }, [aviso, aberto]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => { if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    window.addEventListener("pointerdown", fora);
    window.addEventListener("keydown", tecla);
    return () => { window.removeEventListener("pointerdown", fora); window.removeEventListener("keydown", tecla); };
  }, [aberto]);

  if (!pix || oculto) return null;
  const codigo = codigoPix(pix);
  const copiar = async (o: "chave" | "codigo") => {
    try {
      await navigator.clipboard.writeText(o === "chave" ? pix.chave : codigo);
      setCopiado(o);
      window.setTimeout(() => setCopiado(null), 2000);
    } catch { /* sem permissão: a chave continua visível para copiar à mão */ }
  };

  return (
    <div ref={caixa} className="relative mr-1">
      {aberto && (
        <div role="dialog" aria-label="Contribua com o projeto" className="absolute bottom-0 right-12 w-[min(17rem,calc(100vw-4.5rem))] rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-2xl animate-surgir">
          <button type="button" onClick={() => setAberto(false)} aria-label="Fechar" className="absolute right-2 top-2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
          <p className="text-sm font-bold text-slate-800">Contribua com o projeto</p>
          <p className="mb-2 text-[11px] text-slate-500">Leia o QR Code no app do banco ou copie a chave.</p>
          <div className="flex justify-center"><QrCode texto={codigo} tamanho={168} rotulo="QR Code do Pix de contribuição" /></div>
          <p data-chave-pix className="mt-2 break-all rounded-lg bg-slate-50 px-2 py-1 font-mono text-xs text-slate-700">{pix.chave}</p>
          <div className="mt-2 grid gap-1.5">
            <button type="button" onClick={() => void copiar("chave")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
              {copiado === "chave" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copiado === "chave" ? "Chave copiada" : "Copiar chave"}
            </button>
            <button type="button" onClick={() => void copiar("codigo")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
              {copiado === "codigo" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copiado === "codigo" ? "Código copiado" : "Copiar Pix copia e cola"}
            </button>
          </div>
        </div>
      )}
      {aviso && !aberto && (
        <div role="status" className="absolute bottom-0 right-10 flex items-center gap-1 whitespace-nowrap rounded-full border border-emerald-200 bg-white/95 py-1 pl-3 pr-1 text-[11px] font-semibold text-emerald-700 shadow-md animate-surgir">
          <button type="button" onClick={() => { setAviso(false); setAberto(true); }} className="hover:underline">Contribua com o projeto</button>
          <button type="button" onClick={() => setAviso(false)} aria-label="Dispensar o aviso" className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}
      <button type="button" data-botao-pix onClick={() => { setAviso(false); setAberto(a => !a); }} aria-expanded={aberto} aria-label="Contribuir com o projeto (Pix)" title="Contribua com o projeto (Pix)"
        className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-200 bg-white/90 text-emerald-600 shadow-md backdrop-blur transition hover:bg-white active:scale-95">
        <HeartHandshake className="h-4 w-4" />
      </button>
    </div>
  );
}
