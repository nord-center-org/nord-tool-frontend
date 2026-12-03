import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";

import { funcoesDaAjuda } from "@/react-app/components/bloco/planilha/idiomaPlanilha";
import { buscarFuncoes, exemplo, sintaxe } from "@/react-app/utils/navegacaoPlanilha";

/**
 * FUNC-08: ajuda das fórmulas, como no Google Sheets. Mostra sintaxe, descrição, exemplo e os argumentos de cada
 * função; enquanto se digita uma fórmula, acompanha a função em que o cursor está.
 */
export default function AjudaFormulas({ atual, onFechar }: { atual: string | null; onFechar: () => void }) {
  const lista = useMemo(() => funcoesDaAjuda(), []);
  const [termo, setTermo] = useState("");
  const [escolhida, setEscolhida] = useState<string | null>(null);

  // Acompanha a fórmula: nome completo abre a função; nome pela metade vira a busca.
  useEffect(() => {
    if (!atual) return;
    if (lista.some(f => f.n === atual)) { setEscolhida(atual); setTermo(""); }
    else setTermo(atual);
  }, [atual, lista]);

  const achadas = useMemo(() => buscarFuncoes(lista, termo), [lista, termo]);
  const f = lista.find(x => x.n === escolhida) ?? (termo ? achadas[0] : undefined);

  return (
    <aside aria-label="Ajuda das fórmulas" data-ajuda-formulas=""
      className="absolute right-2 top-2 z-[1005] flex max-h-[calc(100%-1rem)] w-[min(22rem,calc(100%-1rem))] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
        <h2 className="flex-1 text-sm font-bold text-slate-800">Ajuda das fórmulas</h2>
        <button type="button" onClick={onFechar} aria-label="Fechar a ajuda" title="Fechar" className="rounded-md p-1 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
      </div>
      <div className="px-3 pt-2">
        <label htmlFor="busca-formula" className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Procurar função</label>
        <input id="busca-formula" value={termo} onChange={e => { setTermo(e.target.value); setEscolhida(null); }} placeholder="ex.: SOMA, PROCV, média"
          className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none" />
      </div>
      {f && (
        <section className="mx-3 mt-2 rounded-lg bg-slate-50 p-2.5 text-sm" data-funcao={f.n}>
          <p className="font-mono text-[13px] font-bold text-slate-800" data-sintaxe="">{sintaxe(f)}</p>
          <p className="mt-1.5 text-slate-700">{f.d}</p>
          <p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">Exemplo</p>
          <p className="font-mono text-[13px] text-slate-800" data-exemplo="">{exemplo(f)}</p>
          {f.p.length > 0 && (
            <dl className="mt-2 space-y-1">
              {f.p.map(p => (
                <div key={p.name}>
                  <dt className="font-mono text-xs font-bold text-slate-700">{p.name}{p.require === "o" ? " (opcional)" : ""}{p.repeat === "y" ? " (pode repetir)" : ""}</dt>
                  {p.detail && <dd className="text-xs text-slate-600">{p.detail}</dd>}
                </div>
              ))}
            </dl>
          )}
        </section>
      )}
      <ul className="mt-2 min-h-0 flex-1 overflow-y-auto border-t border-slate-100 py-1" aria-label="Funções">
        {achadas.map(x => (
          <li key={x.n}>
            <button type="button" onClick={() => setEscolhida(x.n)} aria-current={x.n === f?.n}
              className={`block w-full px-3 py-1.5 text-left hover:bg-slate-50 ${x.n === f?.n ? "bg-blue-50" : ""}`}>
              <span className="font-mono text-xs font-bold text-slate-800">{x.n}</span>
              <span className="block truncate text-xs text-slate-500">{x.d}</span>
            </button>
          </li>
        ))}
        {!achadas.length && <li className="px-3 py-2 text-xs text-slate-500">Nenhuma função com esse nome. Tente outra palavra.</li>}
      </ul>
    </aside>
  );
}
