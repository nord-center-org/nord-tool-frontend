import { useEffect, useState } from "react";
import { CalendarClock, Loader2 } from "lucide-react";

import type { FinanceiroAnalise } from "@/shared/types";
import { financeiroService } from "@/react-app/services/FinanceiroService";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import { formatarMoeda } from "@/react-app/utils/casamento";
import { competenciaDaData, deslocarMes, rotuloMes, rotuloMesCurto } from "@/react-app/utils/financeiro";
import { contaDaCategoria, fraseDaConta, gravarReserva, lerReserva, reservaValida } from "@/react-app/utils/financeiroAnalise";

interface Props {
  idPessoa: number;
}

/** SPEC-39 E09: quanto gastar no mês que vem por categoria, pelos 6 meses anteriores, com a conta à vista. */
export default function ProximoMes({ idPessoa }: Props) {
  const [competencia] = useState(() => deslocarMes(competenciaDaData(hojeSaoPaulo()), 1));
  const [reserva, setReserva] = useState(lerReserva);
  const [texto, setTexto] = useState(() => String(lerReserva()));
  const [analise, setAnalise] = useState<FinanceiroAnalise | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    setCarregando(true);
    setErro(null);
    financeiroService.analise(competencia, idPessoa || undefined, reserva)
      .then(a => { if (vivo) setAnalise(a ?? null); })
      .catch(e => { if (vivo) setErro(e instanceof Error && e.message ? e.message : "Não foi possível calcular o próximo mês."); })
      .finally(() => { if (vivo) setCarregando(false); });
    return () => { vivo = false; };
  }, [competencia, idPessoa, reserva]);

  const mudarReserva = (v: string) => {
    setTexto(v);
    const n = reservaValida(v);
    if (n !== null) {
      setReserva(n);
      gravarReserva(n);
    }
  };

  const vazio = !carregando && !erro && (!analise || analise.categorias.length === 0);

  return (
    <section aria-label="Próximo mês" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold capitalize text-slate-700">
          <CalendarClock className="h-4 w-4 text-blue-600" aria-hidden /> Próximo mês: {rotuloMes(competencia)}
        </h3>
        <label className="flex items-center gap-1 text-xs text-slate-500">
          Guardar
          <input value={texto} onChange={e => mudarReserva(e.target.value)} inputMode="numeric" aria-label="Percentual das entradas a guardar"
            className="w-12 rounded-lg border border-slate-200 px-2 py-1 text-right text-xs" />
          % das entradas
        </label>
      </div>
      {reservaValida(texto) === null && <p role="alert" className="mt-1 text-xs text-red-700">Use um número inteiro de 0 a 90.</p>}
      {carregando && <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Calculando…</p>}
      {erro && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {vazio && <p className="mt-2 text-xs text-slate-500">Ainda não há gastos nos meses anteriores para sugerir. Anexe um extrato para começar.</p>}
      {!carregando && analise && analise.categorias.length > 0 && (
        <>
          <p className="mt-1 text-xs text-slate-500">{fraseDaConta(analise, formatarMoeda)}</p>
          {analise.qtMesesAnalisados < 6 && (
            <p className="mt-1 text-xs text-amber-700">Só {analise.qtMesesAnalisados} {analise.qtMesesAnalisados === 1 ? "mês tem" : "meses têm"} lançamento; a sugestão melhora com mais histórico.</p>
          )}
          <ul className="mt-2 divide-y divide-slate-100">
            {analise.categorias.map(c => (
              <li key={c.idCategoria} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-700">{c.nmCategoria}</p>
                  <p className="text-xs text-slate-400">{contaDaCategoria(c, analise.fatorAjuste, formatarMoeda)}
                    {c.mesesForaDaCurva.length > 0 && ` · fora da curva em ${c.mesesForaDaCurva.map(rotuloMesCurto).join(", ")}`}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-slate-800">{formatarMoeda(c.vlSugerido)}</p>
                  {c.vlProjetado > 0 && <p className="text-[11px] text-slate-400">fixo {formatarMoeda(c.vlProjetado)}</p>}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-1 flex justify-between border-t border-slate-100 pt-2 text-sm">
            <span className="font-semibold text-slate-600">Total sugerido</span>
            <span className={`font-bold ${analise.vlSomaSugerido > analise.vlLimite ? "text-red-700" : "text-slate-800"}`}>{formatarMoeda(analise.vlSomaSugerido)}</span>
          </p>
          {analise.vlSomaSugerido > analise.vlLimite && (
            <p className="mt-1 text-xs text-red-700">Só o que já é fixo passa do que sobra das entradas. Vale rever um lançamento fixo.</p>
          )}
        </>
      )}
    </section>
  );
}
