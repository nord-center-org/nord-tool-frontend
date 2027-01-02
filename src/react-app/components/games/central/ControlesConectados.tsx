import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Gamepad2 } from "lucide-react";

export interface ItemControle { chave: string; nome: string; tipo: string; Icone: typeof Gamepad2 }

export default function ControlesConectados({ itens, rodape }: { itens: ItemControle[]; rodape?: ReactNode }) {
  const botao = useRef<HTMLButtonElement>(null);
  const cartao = useRef<HTMLDivElement>(null);
  const fixado = useRef(false);
  const timer = useRef(0);
  const fechar = () => { fixado.current = false; setPos(null); };
  const [pos, setPos] = useState<{ x: number; y: number; largura: number } | null>(null);
  const abrir = () => {
    const r = botao.current?.getBoundingClientRect();
    if (!r) return;
    window.clearTimeout(timer.current);
    const largura = Math.min(288, window.innerWidth - 16);
    setPos({ x: Math.max(8, Math.min(r.left, window.innerWidth - largura - 8)), y: r.bottom + 8, largura });
  };
  useEffect(() => {
    if (!pos) return;
    const fecharPorEvento = (e: Event) => {
      if (e.type === "keydown" && (e as KeyboardEvent).key !== "Escape") return;
      if ((e.type === "scroll" || e.type === "pointerdown") && e.target instanceof Node && (cartao.current?.contains(e.target) || botao.current?.contains(e.target))) return;
      fixado.current = false; setPos(null);
    };
    window.addEventListener("scroll", fecharPorEvento, true);
    window.addEventListener("resize", fecharPorEvento);
    window.addEventListener("keydown", fecharPorEvento);
    window.addEventListener("pointerdown", fecharPorEvento);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("scroll", fecharPorEvento, true);
      window.removeEventListener("resize", fecharPorEvento);
      window.removeEventListener("keydown", fecharPorEvento);
      window.removeEventListener("pointerdown", fecharPorEvento);
    };
  }, [pos]);
  const sair = () => { if (!fixado.current && document.activeElement !== botao.current) timer.current = window.setTimeout(fechar, 180); };
  return <div className="ml-auto flex-none" onPointerEnter={e => { if (e.pointerType === "mouse") abrir(); }} onPointerLeave={e => { if (e.pointerType === "mouse") sair(); }}>
    <button ref={botao} type="button" aria-label={`Controles conectados: ${itens.length}`} aria-expanded={!!pos}
      aria-controls={pos ? "cartao-controles-nordgames" : undefined}
      onFocus={abrir} onBlur={e => { if (!fixado.current && !cartao.current?.contains(e.relatedTarget)) fechar(); }} onClick={() => { if (fixado.current) fechar(); else { fixado.current = true; abrir(); } }}
      className="relative inline-flex min-h-9 min-w-10 items-center justify-center rounded-xl text-white/80 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-cyan-300">
      <Gamepad2 className="h-5 w-5" aria-hidden />
      <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-cyan-300 px-1 text-[10px] font-black leading-none text-slate-950" aria-hidden>{itens.length}</span>
    </button>
    {pos && createPortal(<div ref={cartao} id="cartao-controles-nordgames" role="region" aria-label="Controles conectados" tabIndex={0}
      onPointerEnter={() => window.clearTimeout(timer.current)} onPointerLeave={sair}
      style={{ left: pos.x, top: pos.y, width: pos.largura, maxHeight: Math.max(75, window.innerHeight - pos.y - 8) }}
      className="fixed z-[100] overflow-y-auto rounded-2xl bg-slate-900 p-3 shadow-xl ring-1 ring-white/15">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-white/50">Controles conectados</p>
      <ul className="grid gap-2">{itens.map(({ chave, nome, tipo, Icone }) => <li key={chave} className="flex items-center gap-2.5">
        <Icone className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden />
        <span className="min-w-0" title={nome + " · " + tipo}><b className="block truncate text-sm font-bold text-white">{nome}</b><span className="block truncate text-xs text-white/60">{tipo}</span></span>
      </li>)}</ul>
      {rodape && <div className="mt-3">{rodape}</div>}
    </div>, document.body)}
  </div>;
}
