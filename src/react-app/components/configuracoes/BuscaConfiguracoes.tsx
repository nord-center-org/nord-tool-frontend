import { useState } from "react";
import { Search, X } from "lucide-react";
import { buscarOpcoes, CATEGORIAS_CONFIG, type OpcaoConfig } from "@/react-app/utils/buscaConfiguracoes";

/** FUNC-22: busca no topo das Configurações; escolher um resultado leva até a opção e a destaca. */
export default function BuscaConfiguracoes({ ehAdmin, noApp, noExe = false, onEscolher }: { ehAdmin: boolean; noApp: boolean; noExe?: boolean; onEscolher: (id: string) => void }) {
  const [termo, setTermo] = useState("");
  const [ativo, setAtivo] = useState(0);
  const resultados = buscarOpcoes(termo, ehAdmin, noApp, noExe);
  const escolher = (o: OpcaoConfig) => { onEscolher(o.id); setTermo(""); setAtivo(0); };
  const categoria = (o: OpcaoConfig) => CATEGORIAS_CONFIG.find(c => c.id === o.categoria)?.titulo ?? "";

  return (
    <div className="relative mb-4">
      <label htmlFor="busca-configuracoes" className="sr-only">Buscar nas configurações</label>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input id="busca-configuracoes" type="search" value={termo} autoComplete="off" placeholder="Buscar uma configuração (ex.: senha, tema, pix)"
        role="combobox" aria-expanded={!!termo.trim()} aria-controls={termo.trim() ? "resultados-configuracoes" : undefined}
        aria-activedescendant={resultados[ativo] ? `busca-config-${resultados[ativo].id}` : undefined}
        onChange={e => { setTermo(e.target.value); setAtivo(0); }}
        onKeyDown={e => {
          if (e.key === "ArrowDown") { e.preventDefault(); setAtivo(a => Math.max(0, Math.min(a + 1, resultados.length - 1))); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setAtivo(a => Math.max(a - 1, 0)); }
          else if (e.key === "Enter" && resultados[ativo]) { e.preventDefault(); escolher(resultados[ativo]); }
          else if (e.key === "Escape") setTermo("");
        }}
        className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm font-medium shadow-sm outline-none focus:border-blue-400" />
      {termo && <button type="button" onClick={() => setTermo("")} aria-label="Limpar a busca" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>}
      {termo.trim() && (
        <ul id="resultados-configuracoes" role="listbox" aria-label="Resultados da busca" className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          {resultados.length === 0 && <li className="px-4 py-3 text-sm text-slate-500">Nenhuma configuração com “{termo.trim()}”.</li>}
          {resultados.map((o, i) => (
            <li key={o.id} id={`busca-config-${o.id}`} role="option" aria-selected={i === ativo}>
              <button type="button" data-resultado-config={o.id} onMouseEnter={() => setAtivo(i)} onClick={() => escolher(o)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm ${i === ativo ? "bg-blue-50" : ""}`}>
                <span className="font-bold text-slate-800">{o.titulo}</span>
                <span className="shrink-0 text-xs font-medium text-slate-500">{categoria(o)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
