import { useEffect, useState } from "react";
import { Settings2, ShieldCheck, Target } from "lucide-react";

import type { FinanceiroAporte } from "@/shared/types";
import { financeiroService } from "@/react-app/services/FinanceiroService";
import { formatarMoeda } from "@/react-app/utils/casamento";
import { alvosParaParametro, formatarPct, gravarAlvos, gravarPesos, lerAlvos, lerPesos, percentualValido } from "@/react-app/utils/financeiroAporte";

interface Props {
  idPessoa: number;
  /** Muda quando a aba atualiza as cotações, para recalcular junto. */
  versao: number;
}

const ROTULOS_PESO = ["Alocação-alvo", "Desconto (52 semanas)", "Dividendos (12 meses)"];

/** SPEC-39 E12: a ação ou fundo da carteira que mais vale aportar agora, com a conta da nota. Nada é comprado. */
export default function MelhorAporte({ idPessoa, versao }: Props) {
  const [alvos, setAlvos] = useState<Record<string, number>>(lerAlvos);
  const [pesos, setPesos] = useState<[number, number, number]>(lerPesos);
  const [dados, setDados] = useState<FinanceiroAporte | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ajustando, setAjustando] = useState(false);

  useEffect(() => {
    let vivo = true;
    financeiroService.aporte(idPessoa || undefined, alvosParaParametro(alvos), pesos.join(","))
      .then(d => { if (vivo) { setDados(d ?? null); setErro(null); } })
      .catch(e => { if (vivo) setErro(e instanceof Error && e.message ? e.message : "Não foi possível calcular o melhor aporte."); });
    return () => { vivo = false; };
  }, [idPessoa, alvos, pesos, versao]);

  const mudarAlvo = (ticker: string, texto: string) => {
    const n = texto.trim() === "" ? 0 : percentualValido(texto);
    if (n === null) return;
    const novos = { ...alvos, [ticker]: n };
    setAlvos(novos);
    gravarAlvos(novos);
  };

  const mudarPeso = (i: number, texto: string) => {
    const n = percentualValido(texto);
    if (n === null) return;
    const novos = [...pesos] as [number, number, number];
    novos[i] = n;
    if (novos.every(p => p === 0)) return;
    setPesos(novos);
    gravarPesos(novos);
  };

  if (erro) return <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>;
  if (!dados || dados.ativos.length === 0) return null;
  const destaque = dados.ativos.find(a => a.cdTicker === dados.cdDestaque);

  return (
    <section aria-label="Melhor aporte agora" className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-700"><Target className="h-4 w-4 text-blue-600" aria-hidden /> Melhor aporte agora</h3>
          {destaque && (
            <>
              <p className="mt-1 text-lg font-black text-slate-800">{destaque.cdTicker} <span className="text-sm font-bold text-blue-600">nota {destaque.nrNota}</span></p>
              <p className="text-sm text-slate-600">{destaque.dsPorque}</p>
              <p className="mt-0.5 text-xs text-slate-400">
                {formatarMoeda(destaque.vlCotacao)}{destaque.dhCotacao ? ` · atualizado em ${destaque.dhCotacao}, até 30 min de atraso` : ""}
              </p>
            </>
          )}
        </div>
        <button type="button" onClick={() => setAjustando(v => !v)} aria-expanded={ajustando}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50">
          <Settings2 className="h-3.5 w-3.5" aria-hidden /> Alvos e pesos
        </button>
      </div>

      {ajustando && (
        <div className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-3">
          {ROTULOS_PESO.map((r, i) => (
            <label key={r} className="flex items-center justify-between gap-2 text-xs text-slate-600">
              {r}
              <input defaultValue={pesos[i]} onChange={e => mudarPeso(i, e.target.value)} inputMode="numeric" aria-label={`Peso de ${r}`}
                className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-right" />
            </label>
          ))}
          <p className="text-[11px] text-slate-400 sm:col-span-3">
            {dados.alvoPadrao ? "Sem alvo definido, cada ativo vale a mesma fatia. " : ""}Digite o alvo de cada ativo em % na tabela abaixo.
          </p>
        </div>
      )}

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-xs">
          <thead className="text-left text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="py-1 pr-2">Ativo</th><th className="px-2 text-right">Nota</th><th className="px-2 text-right">Na carteira</th>
              <th className="px-2 text-right">Alvo</th><th className="px-2 text-right">Desconto 52 sem.</th><th className="px-2 text-right">Dividendos 12 m</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dados.ativos.map(a => (
              <tr key={a.cdTicker} title={a.dsPorque}>
                <td className="py-1.5 pr-2 font-bold text-slate-700">{a.cdTicker}</td>
                <td className="px-2 text-right font-bold tabular-nums text-slate-800">{a.nrNota}</td>
                <td className="px-2 text-right tabular-nums">{formatarPct(a.pcAtual)}</td>
                <td className="px-2 text-right">
                  {ajustando ? (
                    <input defaultValue={alvos[a.cdTicker] ?? ""} placeholder={String(Math.round(a.pcAlvo))} onChange={e => mudarAlvo(a.cdTicker, e.target.value)}
                      inputMode="numeric" aria-label={`Alvo de ${a.cdTicker} em %`} className="w-14 rounded border border-slate-200 px-1.5 py-0.5 text-right" />
                  ) : <span className="tabular-nums">{formatarPct(a.pcAlvo)}</span>}
                </td>
                <td className="px-2 text-right tabular-nums">{formatarPct(a.pcDesconto)}</td>
                <td className="px-2 text-right tabular-nums">{formatarPct(a.pcDividendYield)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-slate-400">
        Nota de 0 a 100: {dados.pesoAlocacao}% alocação-alvo, {dados.pesoDesconto}% desconto contra a média de 52 semanas e {dados.pesoDividendos}% dividendos de 12 meses.
      </p>
      <p className="mt-2 flex items-start gap-2 text-[11px] text-slate-500"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />{dados.dsAviso}</p>
    </section>
  );
}
