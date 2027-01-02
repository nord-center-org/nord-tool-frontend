import { useEffect, useRef, useState } from "react";
import { Gamepad2 } from "lucide-react";

export interface ItemControle { chave: string; nome: string; tipo: string; Icone: typeof Gamepad2 }

/**
 * Ícone dos controles conectados ao lado das abas. O cartão abre ao passar o mouse, ao focar (gamepad) ou ao clicar,
 * em posição fixa na tela: a barra de abas rola na horizontal e cortaria um cartão posicionado dentro dela.
 */
export default function ControlesConectados({ itens }: { itens: ItemControle[] }) {
  const botao = useRef<HTMLButtonElement>(null);
  const [aberto, setAberto] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const abrir = () => {
    const r = botao.current?.getBoundingClientRect();
    if (r) setPos({ x: Math.max(8, Math.min(r.left, window.innerWidth - 296)), y: r.bottom + 8 });
    setAberto(true);
  };
  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: Event) => { if (e.type === "keydown" && (e as KeyboardEvent).key !== "Escape") return; setAberto(false); };
    window.addEventListener("scroll", fechar, true);
    window.addEventListener("resize", fechar);
    window.addEventListener("keydown", fechar);
    return () => { window.removeEventListener("scroll", fechar, true); window.removeEventListener("resize", fechar); window.removeEventListener("keydown", fechar); };
  }, [aberto]);
  return (
    <div className="relative flex-none" onMouseEnter={abrir} onMouseLeave={() => setAberto(false)}>
      <button ref={botao} type="button" aria-label={`Controles conectados: ${itens.length}`} aria-expanded={aberto} aria-controls="cartao-controles"
        onFocus={abrir} onBlur={() => setAberto(false)} onClick={() => (aberto ? setAberto(false) : abrir())}
        className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-white/80 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-cyan-300">
        <Gamepad2 className="h-5 w-5" aria-hidden />
        <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-cyan-300 px-1 text-[10px] font-black leading-none text-slate-950" aria-hidden>{itens.length}</span>
      </button>
      {aberto && (
        <div id="cartao-controles" role="tooltip" style={{ left: pos.x, top: pos.y }}
          className="pointer-events-none fixed z-[90] w-72 rounded-2xl bg-slate-900 p-3 shadow-xl ring-1 ring-white/15">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-white/50">Controles conectados</p>
          <ul className="grid gap-2">
            {itens.map(({ chave, nome, tipo, Icone }) => (
              <li key={chave} className="flex items-center gap-2.5">
                <Icone className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden />
                <span className="min-w-0"><b className="block truncate text-sm font-bold text-white">{nome}</b><span className="block truncate text-xs text-white/60">{tipo}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
