import { useMemo, useState } from "react";
import { CalendarCheck, ChevronLeft, ChevronRight, Flame, Loader2, Trash2 } from "lucide-react";

import { treinoService, type Treino, type TreinoSessao } from "@/react-app/services/TreinoService";
import { diasDoMes, diasTreinadosNoMes, nomeDoMes, outroMes, sequenciaAtual } from "@/react-app/utils/saude";
import { DIAS_CURTOS, diaDaSemana, diasDeTexto } from "@/react-app/utils/treinos";

interface Props { treinos: Treino[]; sessoes: TreinoSessao[]; hoje: string; onMudou: (aviso?: string) => void; onErro: (m: string) => void }

const dataBr = (iso: string) => iso.split("-").reverse().join("/");

/**
 * Treinos v2 (FUNC-15): faixa com todos os dias do mês. Marcar um dia registra o treino daquele dia
 * (sem detalhar exercícios), o que preenche a frequência e o resumo: dias treinados no mês e sequência atual.
 */
export default function FaixaMes({ treinos, sessoes, hoje, onMudou, onErro }: Props) {
  const [mes, setMes] = useState(hoje.slice(0, 8) + "01");
  const [dia, setDia] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const porDia = useMemo(() => {
    const m = new Map<string, TreinoSessao[]>();
    for (const s of sessoes) m.set(s.dtSessao, [...(m.get(s.dtSessao) ?? []), s]);
    return m;
  }, [sessoes]);
  const datas = useMemo(() => [...porDia.keys()], [porDia]);
  const dias = diasDoMes(mes);
  const noMes = diasTreinadosNoMes(datas, mes);
  const seq = sequenciaAtual(datas, hoje);
  const ativos = treinos.filter(t => t.inAtivo);
  const doDia = dia ? porDia.get(dia) ?? [] : [];
  // Sugere primeiro as fichas marcadas para o dia da semana escolhido.
  const sugeridos = dia ? [...ativos].sort((a, b) => Number(diasDeTexto(b.txDias).includes(diaDaSemana(dia))) - Number(diasDeTexto(a.txDias).includes(diaDaSemana(dia)))) : [];

  const marcar = async (t: Treino) => {
    if (!dia) return;
    setOcupado(true);
    try {
      await treinoService.registrar({ idTreino: t.id, dtSessao: dia, nrDuracaoMin: null, txObservacao: null, atualizarCargas: false, exercicios: [] });
      onMudou(`${t.nmTreino} marcado em ${dataBr(dia)}.`);
    } catch (e) {
      onErro(e instanceof Error && e.message ? e.message : "Não foi possível marcar o treino.");
    } finally { setOcupado(false); }
  };

  const desmarcar = async (s: TreinoSessao) => {
    if (!window.confirm(`Desmarcar ${s.nmTreino} em ${dataBr(s.dtSessao)}?`)) return;
    setOcupado(true);
    try { await treinoService.excluirSessao(s.id); onMudou("Treino desmarcado."); } catch (e) {
      onErro(e instanceof Error && e.message ? e.message : "Não foi possível desmarcar.");
    } finally { setOcupado(false); }
  };

  return (
    <section aria-label="Treinos do mês" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => { setMes(outroMes(mes, -1)); setDia(null); }} aria-label="Mês anterior" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><ChevronLeft className="h-4 w-4" /></button>
          <h3 className="min-w-[9rem] text-center text-sm font-bold capitalize text-slate-800">{nomeDoMes(mes)}</h3>
          <button type="button" onClick={() => { setMes(outroMes(mes, 1)); setDia(null); }} aria-label="Próximo mês" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><ChevronRight className="h-4 w-4" /></button>
        </div>
        <div className="flex gap-2 text-xs font-semibold" data-resumo-mes>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-blue-700"><CalendarCheck className="h-3.5 w-3.5" />{noMes} dia{noMes === 1 ? "" : "s"} treinado{noMes === 1 ? "" : "s"}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-orange-700"><Flame className="h-3.5 w-3.5" />Sequência: {seq} dia{seq === 1 ? "" : "s"}</span>
        </div>
      </div>

      <ol className="mt-3 grid grid-cols-7 gap-1 sm:grid-cols-[repeat(auto-fill,minmax(2.6rem,1fr))]" aria-label="Dias do mês">
        {dias.map(d => {
          const feito = porDia.has(d);
          const futuro = d > hoje;
          const ativo = d === dia;
          return (
            <li key={d}>
              <button type="button" disabled={futuro} onClick={() => setDia(ativo ? null : d)} data-dia={d} data-feito={feito || undefined}
                aria-pressed={ativo} aria-label={`${dataBr(d)}${feito ? ", treinado" : ""}`}
                className={`flex w-full flex-col items-center rounded-lg py-1 text-xs transition ${feito ? "bg-blue-600 font-bold text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"} ${d === hoje ? "ring-2 ring-orange-400" : ""} ${ativo ? "outline outline-2 outline-offset-1 outline-slate-800" : ""} disabled:cursor-default disabled:opacity-40`}>
                <span className={`text-[9px] ${feito ? "text-white/70" : "text-slate-400"}`}>{DIAS_CURTOS[diaDaSemana(d) - 1]}</span>
                {Number(d.slice(8))}
              </button>
            </li>
          );
        })}
      </ol>

      {dia && (
        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm" data-painel-dia>
          <p className="font-semibold text-slate-700">{dataBr(dia)}{ocupado && <Loader2 className="ml-2 inline h-4 w-4 animate-spin text-blue-500" aria-label="Salvando" />}</p>
          {doDia.length > 0 && (
            <ul className="mt-1 space-y-1">
              {doDia.map(s => (
                <li key={s.id} className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">✓ {s.nmTreino}{s.exercicios.length ? ` · ${s.exercicios.filter(e => e.inFeito).length}/${s.exercicios.length} exercícios` : ""}</span>
                  <button type="button" disabled={ocupado} onClick={() => void desmarcar(s)} aria-label={`Desmarcar ${s.nmTreino}`} className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          )}
          {ativos.length === 0 ? <p className="mt-1 text-slate-500">Monte uma ficha para marcar treinos.</p> : (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="self-center text-xs text-slate-500">{doDia.length ? "Marcar outro:" : "Marcar treino feito:"}</span>
              {sugeridos.map(t => (
                <button key={t.id} type="button" disabled={ocupado} onClick={() => void marcar(t)}
                  className="rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-50">{t.nmTreino}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
