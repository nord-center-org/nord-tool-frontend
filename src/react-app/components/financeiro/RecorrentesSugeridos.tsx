import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Loader2, Repeat, X } from "lucide-react";

import type { FinanceiroRecorrenteSugerido } from "@/shared/types";
import { financeiroService } from "@/react-app/services/FinanceiroService";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import { formatarMoeda } from "@/react-app/utils/casamento";
import { chaveRecorrente, formDaSugestao, gravarIgnorados, lerIgnorados, separarRecorrentes } from "@/react-app/utils/financeiroRecorrentes";

interface Props {
  idPessoa: number;
}

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);

/** SPEC-39 E07: o que se repete todo mês, separado em entradas e saídas; um toque vira lançamento fixo. */
export default function RecorrentesSugeridos({ idPessoa }: Props) {
  const [lista, setLista] = useState<FinanceiroRecorrenteSugerido[]>([]);
  const [ignorados, setIgnorados] = useState<string[]>(lerIgnorados);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setLista(await financeiroService.recorrentesSugeridos(idPessoa || undefined));
    } catch {
      setLista([]);
    }
  }, [idPessoa]);

  useEffect(() => { void carregar(); }, [carregar]);

  const { entradas, saidas } = useMemo(() => separarRecorrentes(lista, ignorados), [lista, ignorados]);

  const confirmar = async (s: FinanceiroRecorrenteSugerido) => {
    setOcupado(chaveRecorrente(s));
    setErro(null);
    try {
      await financeiroService.criarRecorrencia(formDaSugestao(s, hojeSaoPaulo()));
      setAviso(`"${s.dsExemplo}" virou lançamento fixo a partir do mês que vem.`);
      await carregar();
    } catch (e) {
      setErro(mensagem(e, "Não foi possível criar o lançamento fixo."));
    } finally {
      setOcupado(null);
    }
  };

  const ignorar = (s: FinanceiroRecorrenteSugerido) => {
    const novos = [...ignorados, chaveRecorrente(s)];
    setIgnorados(novos);
    gravarIgnorados(novos);
  };

  if (entradas.length + saidas.length === 0) return aviso ? <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{aviso}</p> : null;

  const grupo = (titulo: string, itens: FinanceiroRecorrenteSugerido[], cor: string) => itens.length > 0 && (
    <div>
      <p className={`text-[10px] font-bold uppercase tracking-wider ${cor}`}>{titulo}</p>
      <ul className="mt-1 divide-y divide-slate-100">
        {itens.map(s => (
          <li key={chaveRecorrente(s)} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-700">{s.dsExemplo}</p>
              <p className="text-xs text-slate-400">{formatarMoeda(s.vlSugerido)} · todo dia {s.nrDia} · {s.qtMeses} meses · {s.nmCategoria}</p>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => void confirmar(s)} disabled={ocupado !== null}
                className="flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                {ocupado === chaveRecorrente(s) ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Check className="h-3.5 w-3.5" aria-hidden />} Virar fixo
              </button>
              <button type="button" onClick={() => ignorar(s)} aria-label={`Ignorar ${s.dsExemplo}`}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <section aria-label="Recorrentes encontrados" className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-700"><Repeat className="h-4 w-4 text-blue-600" aria-hidden /> Recorrentes encontrados</h3>
      <p className="mt-0.5 text-xs text-slate-500">Isto se repetiu nos últimos meses. Como fixo, entra sozinho na projeção dos próximos meses.</p>
      {aviso && <p role="status" className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{aviso}</p>}
      {erro && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="mt-2 space-y-3">
        {grupo("Entradas", entradas, "text-emerald-700")}
        {grupo("Saídas", saidas, "text-red-700")}
      </div>
    </section>
  );
}
