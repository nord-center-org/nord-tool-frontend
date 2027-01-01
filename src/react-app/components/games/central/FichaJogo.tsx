import { Play, X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

export default function FichaJogo({ nome, subtitulo, descricao, capa, aoFechar, aoJogar, bloqueado = false, tema, children }: {
  nome: string; subtitulo: string; descricao: string; capa?: ReactNode; aoFechar: () => void;
  aoJogar?: () => void; bloqueado?: boolean; tema?: "aviacao"; children?: ReactNode;
}) {
  const id = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const atual = dialogo.current;
    if (!atual) return;
    const anterior = document.activeElement;
    atual.showModal();
    return () => {
      atual.close();
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={dialogo} aria-labelledby={id} onCancel={e => { e.preventDefault(); aoFechar(); }}
    onClick={e => { if (e.target === e.currentTarget) aoFechar(); }}
    className="m-auto max-h-[90dvh] w-[min(92vw,40rem)] max-w-none overflow-y-auto rounded-3xl border border-white/15 bg-slate-950 p-0 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm">
    <article className={`relative grid gap-5 p-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:p-7 ${tema === "aviacao" ? "bg-[radial-gradient(ellipse_at_top_right,#294c58,#101b2a)]" : ""}`}>
      <button type="button" onClick={aoFechar} aria-label="Fechar prévia" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-slate-900 text-white ring-1 ring-white/15 hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-cyan-300"><X size={20} aria-hidden /></button>
      <div className="relative isolate mx-auto aspect-[3/4] w-28 overflow-hidden rounded-xl bg-slate-900 sm:w-full">{capa}</div>
      <div className="min-w-0 space-y-4 pt-1 sm:pr-8">
        <header><p className="mb-1 pr-7 text-xs font-bold uppercase tracking-widest text-cyan-200">{subtitulo}</p><h2 id={id} className="break-words pr-7 text-2xl font-black leading-tight sm:text-3xl">{nome}</h2></header>
        <p className="text-sm leading-relaxed text-slate-300">{descricao}</p>
        {children}
        {aoJogar && <button type="button" disabled={bloqueado} onClick={aoJogar}
          className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2 font-black text-slate-950 disabled:opacity-45 ${tema === "aviacao" ? "bg-amber-200 hover:bg-amber-100" : "bg-cyan-300 hover:bg-cyan-200"}`}>
          <Play size={18} fill="currentColor" aria-hidden /> {tema === "aviacao" ? "Entrar no hangar" : "Jogar agora"}
        </button>}
      </div>
    </article>
  </dialog>;
}
