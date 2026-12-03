import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pipette, Plus } from "lucide-react";

import { comRecente, gravarRecentes, hexParaRgb, lerRecentes, normalizarHex, rgbParaHex } from "@/react-app/utils/cores";

type ContaGotas = { open: () => Promise<{ sRGBHex: string }> };
const armazenamento = () => { try { return window.localStorage; } catch { return undefined; } };

/**
 * FUNC-08: seletor de cores completo, ao lado das cores fixas: paleta livre, hexadecimal, RGB, conta-gotas (onde o
 * navegador tem) e as últimas cores usadas, guardadas no aparelho.
 */
export default function SeletorCor({ cor, onEscolher, rotulo = "Mais cores" }: { cor: string; onEscolher: (cor: string) => void; rotulo?: string }) {
  const [aberto, setAberto] = useState(false);
  const [recentes, setRecentes] = useState<string[]>(() => lerRecentes(armazenamento()));
  const [hex, setHex] = useState(cor);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const atual = normalizarHex(hex) ?? normalizarHex(cor) ?? "#000000";
  const rgb = hexParaRgb(atual) ?? { r: 0, g: 0, b: 0 };
  const temContaGotas = typeof window !== "undefined" && "EyeDropper" in window;

  useEffect(() => { if (aberto) setHex(normalizarHex(cor) ?? "#000000"); }, [aberto, cor]);

  // Painel fixo na tela, perto do botão, sem sair da janela (a barra pode estar em cima, nas laterais ou flutuante).
  useLayoutEffect(() => {
    if (!aberto || !botao.current) return;
    const b = botao.current.getBoundingClientRect();
    const w = painel.current?.offsetWidth ?? 256, h = painel.current?.offsetHeight ?? 320;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, b.left));
    const abaixo = b.bottom + 6 + h <= window.innerHeight;
    setPos({ left, top: abaixo ? b.bottom + 6 : Math.max(8, b.top - h - 6) });
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Node;
      if (!painel.current?.contains(alvo) && !botao.current?.contains(alvo)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setAberto(false); botao.current?.focus(); } };
    window.addEventListener("pointerdown", fora, true);
    window.addEventListener("keydown", esc, true);
    return () => { window.removeEventListener("pointerdown", fora, true); window.removeEventListener("keydown", esc, true); };
  }, [aberto]);

  const usar = (c: string) => {
    const h = normalizarHex(c);
    if (!h) return;
    const lista = comRecente(recentes, h);
    setRecentes(lista);
    gravarRecentes(armazenamento(), lista);
    onEscolher(h);
    setAberto(false);
  };
  const contaGotas = async () => {
    try {
      const r = await new (window as unknown as { EyeDropper: new () => ContaGotas }).EyeDropper().open();
      setHex(r.sRGBHex);
    } catch { /* cancelou */ }
  };
  const mudarCanal = (k: "r" | "g" | "b", v: string) => setHex(rgbParaHex(k === "r" ? Number(v) : rgb.r, k === "g" ? Number(v) : rgb.g, k === "b" ? Number(v) : rgb.b));
  const campo = "w-full rounded-md border border-slate-200 px-1.5 py-1 text-xs focus:border-blue-500 focus:outline-none";

  return (
    <>
      <button ref={botao} type="button" onClick={() => setAberto(a => !a)} aria-label={rotulo} title={rotulo} aria-expanded={aberto} data-seletor-cor=""
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-400 text-slate-600 hover:bg-slate-100">
        <Plus className="h-3.5 w-3.5" />
      </button>
      {aberto && (
        <div ref={painel} role="dialog" aria-label="Escolher cor" data-painel-cor=""
          className="fixed z-[80] w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg" style={pos ?? { left: -9999, top: 0 }}>
          <div className="flex items-center gap-2">
            <label className="flex flex-1 items-center gap-2 text-xs font-bold text-slate-600">
              <input type="color" value={atual} onChange={e => setHex(e.target.value)} aria-label="Paleta de cores" className="h-9 w-12 cursor-pointer rounded border border-slate-200 bg-white p-0.5" />
              Paleta
            </label>
            {temContaGotas && (
              <button type="button" onClick={() => void contaGotas()} title="Conta-gotas: pegar uma cor da tela" aria-label="Conta-gotas"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><Pipette className="h-4 w-4" /></button>
            )}
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            <label className="col-span-4 text-[11px] font-bold text-slate-500">Hexadecimal
              <input value={hex} onChange={e => setHex(e.target.value)} onKeyDown={e => { if (e.key === "Enter") usar(hex); }} maxLength={7} spellCheck={false}
                aria-invalid={!normalizarHex(hex)} className={`${campo} mt-0.5 font-mono`} />
            </label>
            {(["r", "g", "b"] as const).map(k => (
              <label key={k} className="text-[11px] font-bold uppercase text-slate-500">{k}
                <input type="number" min={0} max={255} value={rgb[k]} onChange={e => mudarCanal(k, e.target.value)} className={`${campo} mt-0.5`} />
              </label>
            ))}
            <span className="mt-4 h-7 rounded-md border border-slate-200" style={{ background: atual }} aria-hidden="true" />
          </div>
          {!normalizarHex(hex) && <p className="mt-1 text-[11px] text-red-600">Use 6 dígitos, como #1E40AF.</p>}
          {recentes.length > 0 && (
            <div className="mt-2">
              <p className="text-[11px] font-bold text-slate-500">Recentes</p>
              <div className="mt-1 flex flex-wrap gap-1.5" data-cores-recentes="">
                {recentes.map(c => (
                  <button key={c} type="button" onClick={() => usar(c)} aria-label={`Cor recente ${c}`} title={c}
                    className="h-6 w-6 rounded-full border border-slate-300" style={{ background: c }} />
                ))}
              </div>
            </div>
          )}
          <button type="button" onClick={() => usar(hex)} disabled={!normalizarHex(hex)}
            className="mt-3 w-full rounded-lg bg-blue-600 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50">Usar esta cor</button>
        </div>
      )}
    </>
  );
}
