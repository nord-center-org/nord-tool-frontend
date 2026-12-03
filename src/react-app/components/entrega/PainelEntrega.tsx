import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CalendarDays, CheckCircle2, Clock, Home, Loader2, RotateCcw, XCircle, type LucideIcon } from "lucide-react";
import type { ApartamentoVistoriaDto, ApartamentoVistoriaForm } from "@/shared/types";
import { apartamentoVistoriaService } from "@/react-app/services/ApartamentoVistoriaService";
import { termoReprovaService } from "@/react-app/services/TermoReprovaService";
import type { ResumoTermos } from "@/react-app/utils/termoLista";
import { CATEGORIAS_ENTREGA, calcularDashboard, categoriaDoStatus, filtrarEntrega, paraDataIso, type CategoriaEntrega } from "@/react-app/utils/dashboardStats";
import CardFinalizacaoDat from "@/react-app/components/CardFinalizacaoDat";
import ApartmentModal from "@/react-app/components/ApartmentModal";
import { useObra } from "@/react-app/hooks/useObra";

const VISUAL: Record<Exclude<CategoriaEntrega, "outros">, { icon: LucideIcon; texto: string; fundo: string; anel: string; barra: string }> = {
  nao_liberados: { icon: AlertCircle, texto: "text-orange-700", fundo: "bg-orange-50", anel: "ring-orange-400", barra: "bg-orange-500" },
  agendados: { icon: Clock, texto: "text-purple-700", fundo: "bg-purple-50", anel: "ring-purple-400", barra: "bg-purple-500" },
  liberados: { icon: Home, texto: "text-blue-700", fundo: "bg-blue-50", anel: "ring-blue-400", barra: "bg-blue-500" },
  aprovados: { icon: CheckCircle2, texto: "text-green-700", fundo: "bg-green-50", anel: "ring-green-400", barra: "bg-green-500" },
  reprovados: { icon: XCircle, texto: "text-red-700", fundo: "bg-red-50", anel: "ring-red-400", barra: "bg-red-500" },
  pendentes: { icon: Clock, texto: "text-yellow-700", fundo: "bg-yellow-50", anel: "ring-yellow-400", barra: "bg-yellow-500" },
};

function dataCurta(valor?: string | null): string {
  const iso = paraDataIso(valor);
  return iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "sem data";
}

/**
 * Painel da Entrega: à esquerda a lista dos apartamentos, à direita os indicadores. Tudo sai da mesma lista
 * (já filtrada pela obra do perfil no backend) e dos mesmos filtros; clicar num indicador filtra a lista.
 */
export default function PainelEntrega() {
  const { fases, obra } = useObra();
  const [apartamentos, setApartamentos] = useState<ApartamentoVistoriaDto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fase, setFase] = useState("");
  const [inicio, setInicio] = useState("");
  const [fim, setFim] = useState("");
  const [categoria, setCategoria] = useState<CategoriaEntrega | null>(null);
  const [aberto, setAberto] = useState<ApartamentoVistoriaDto | null>(null);
  const [resumoDat, setResumoDat] = useState<ResumoTermos | null>(null);
  const [carregandoDat, setCarregandoDat] = useState(true);
  const [erroDat, setErroDat] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      setApartamentos((await apartamentoVistoriaService.listar()) ?? []);
    } catch (e) {
      setErro(e instanceof Error && e.message ? e.message : "Não foi possível carregar os apartamentos.");
    } finally {
      setCarregando(false);
    }
  }, []);
  const carregarDat = useCallback(() => {
    setCarregandoDat(true);
    termoReprovaService.resumoGeral()
      .then(d => { setResumoDat(d); setErroDat(null); })
      .catch(e => setErroDat(e instanceof Error && e.message ? e.message : "Não foi possível carregar o controle do DAT."))
      .finally(() => setCarregandoDat(false));
  }, []);
  useEffect(() => { void carregar(); carregarDat(); }, [carregar, carregarDat]);

  const filtros = useMemo(() => ({ condo: fase || undefined, startDate: inicio || undefined, endDate: fim || undefined }), [fase, inicio, fim]);
  const totais = useMemo(() => calcularDashboard(apartamentos, filtros), [apartamentos, filtros]);
  const lista = useMemo(
    () => filtrarEntrega(apartamentos, filtros, categoria)
      .sort((a, b) => (paraDataIso(b.dtApartamentoVigente) ?? "").localeCompare(paraDataIso(a.dtApartamentoVigente) ?? "") || a.nmApartamentoVistoria.localeCompare(b.nmApartamentoVistoria, "pt-BR", { numeric: true })),
    [apartamentos, filtros, categoria],
  );
  const pct = (n: number) => (totais.total > 0 ? Math.round((n / totais.total) * 1000) / 10 : 0);
  const vistoriadas = totais.aprovados + totais.reprovados + totais.pendentes;
  const filtrosAtivos = !!(fase || inicio || fim || categoria);

  const salvo = async (form: ApartamentoVistoriaForm) => {
    setAberto(null);
    await carregar();
    if (form.idApartamentoVistoria) carregarDat();
  };

  if (carregando && apartamentos.length === 0) {
    return <div className="flex h-64 items-center justify-center" role="status" aria-label="Carregando"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>;
  }
  if (erro) {
    return (
      <div className="mx-auto mt-10 max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm" role="alert">
        <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
        <p className="font-bold text-slate-800">Não foi possível carregar a Entrega</p>
        <p className="mt-1 text-sm text-slate-500">{erro}</p>
        <button type="button" onClick={() => void carregar()} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
          <RotateCcw className="h-4 w-4" /> Tentar de novo
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtros: fase da obra e período valem para a lista E para os indicadores. */}
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        {fases.length > 1 && (
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-1" role="group" aria-label="Fase">
            <button type="button" onClick={() => setFase("")} aria-pressed={!fase}
              className={`rounded-md px-3 py-1.5 text-sm font-bold ${!fase ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"}`}>Todas</button>
            {fases.map(f => (
              <button key={f.sigla} type="button" onClick={() => setFase(fase === f.sigla ? "" : f.sigla)} aria-pressed={fase === f.sigla}
                className={`rounded-md px-3 py-1.5 text-sm font-bold ${fase === f.sigla ? "bg-white text-blue-600 shadow-sm" : "text-slate-500"}`}>{f.nome}</button>
            ))}
          </div>
        )}
        <label className="flex flex-col text-xs font-bold uppercase text-slate-400">De
          <input type="date" value={inicio} onChange={e => setInicio(e.target.value)} className="mt-1 rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-normal normal-case text-slate-700" />
        </label>
        <label className="flex flex-col text-xs font-bold uppercase text-slate-400">Até
          <input type="date" value={fim} onChange={e => setFim(e.target.value)} className="mt-1 rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-normal normal-case text-slate-700" />
        </label>
        <button type="button" onClick={() => { const h = new Date().toISOString().slice(0, 10); setInicio(h); setFim(h); }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200"><CalendarDays className="h-4 w-4" />Hoje</button>
        {filtrosAtivos && (
          <button type="button" onClick={() => { setFase(""); setInicio(""); setFim(""); setCategoria(null); }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-100"><RotateCcw className="h-4 w-4" />Limpar</button>
        )}
        <p className="ml-auto text-sm text-slate-500">{obra ? <>Obra <strong className="text-slate-700">{obra.nmObra}</strong></> : "Todas as obras"}</p>
      </div>

      {/* Indicadores: o número é o tamanho da lista que o clique abre. */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7" role="group" aria-label="Indicadores">
        <button type="button" onClick={() => setCategoria(null)} aria-pressed={categoria === null}
          className={`rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:shadow-md ${categoria === null ? "ring-2 ring-slate-400" : ""}`}>
          <p className="text-2xl font-black text-slate-800">{totais.total}</p>
          <p className="text-sm text-slate-500">Total</p>
        </button>
        {CATEGORIAS_ENTREGA.map(c => {
          const v = VISUAL[c.chave];
          const ativo = categoria === c.chave;
          return (
            <button key={c.chave} type="button" onClick={() => setCategoria(ativo ? null : c.chave)} aria-pressed={ativo} data-indicador={c.chave}
              className={`rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:shadow-md ${ativo ? `ring-2 ${v.anel}` : ""}`}>
              <div className="flex items-center justify-between">
                <span className={`rounded-lg p-1.5 ${v.fundo}`}><v.icon className={`h-4 w-4 ${v.texto}`} aria-hidden="true" /></span>
                <span className={`text-xs font-bold ${v.texto}`}>{pct(totais[c.chave])}%</span>
              </div>
              <p className="mt-2 text-2xl font-black text-slate-800">{totais[c.chave]}</p>
              <p className="text-sm text-slate-500">{c.rotulo}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Lista */}
        <section className="flex max-h-[70vh] min-h-[16rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Apartamentos">
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h3 className="font-bold text-slate-800">{categoria ? CATEGORIAS_ENTREGA.find(c => c.chave === categoria)?.rotulo : "Apartamentos"}</h3>
            <span className="text-sm text-slate-500">{lista.length}</span>
          </header>
          {lista.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
              <AlertCircle className="h-10 w-10 text-slate-300" aria-hidden="true" />
              <p className="font-medium text-slate-500">
                {apartamentos.length === 0 ? "Nenhum apartamento cadastrado nesta obra ainda." : "Nenhum apartamento com esses filtros."}
              </p>
              {filtrosAtivos && <button type="button" onClick={() => { setFase(""); setInicio(""); setFim(""); setCategoria(null); }} className="text-sm font-bold text-blue-600 hover:underline">Limpar filtros</button>}
            </div>
          ) : (
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto">
              {lista.map(a => {
                const cat = categoriaDoStatus(a.nmStatusVistoria);
                const v = cat === "outros" ? null : VISUAL[cat];
                return (
                  <li key={a.idApartamentoVistoria}>
                    <button type="button" onClick={() => setAberto(a)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold text-slate-800">{a.nmApartamentoVistoria}</span>
                        <span className="block text-xs text-slate-500">{dataCurta(a.dtApartamentoVigente)}{a.nmHorarioVistoria ? ` · ${a.nmHorarioVistoria}` : ""}</span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${v ? `${v.fundo} ${v.texto}` : "bg-slate-100 text-slate-600"}`}>{a.nmStatusVistoria ?? "Sem status"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Dashboard */}
        <section className="space-y-4" aria-label="Dashboard">
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
            <div><p className="text-xs font-bold uppercase text-slate-400">Liberadas pela obra</p><p className="text-xl font-black text-blue-600">{totais.agendados + totais.liberados + vistoriadas}</p></div>
            <div><p className="text-xs font-bold uppercase text-slate-400">Vistoriadas</p><p className="text-xl font-black text-slate-800">{vistoriadas}</p></div>
            <div><p className="text-xs font-bold uppercase text-slate-400">Aprovadas</p><p className="text-xl font-black text-green-600">{totais.aprovados + totais.pendentes}</p></div>
            <div><p className="text-xs font-bold uppercase text-slate-400">Reprovadas</p><p className="text-xl font-black text-red-600">{totais.reprovados}</p></div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-3 font-bold text-slate-800">Distribuição</h3>
            <ul className="space-y-2">
              {CATEGORIAS_ENTREGA.map(c => (
                <li key={c.chave}>
                  <button type="button" onClick={() => setCategoria(categoria === c.chave ? null : c.chave)} className="grid w-full grid-cols-[8rem_1fr_3rem] items-center gap-3 rounded-lg px-1 py-0.5 text-left text-sm hover:bg-slate-50">
                    <span className="text-slate-600">{c.rotulo}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${VISUAL[c.chave].barra}`} style={{ width: `${pct(totais[c.chave])}%` }} /></span>
                    <span className="text-right font-bold text-slate-700">{totais[c.chave]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <CardFinalizacaoDat resumo={resumoDat} carregando={carregandoDat} erro={erroDat} />
        </section>
      </div>

      {aberto && <ApartmentModal apartment={aberto} onClose={() => setAberto(null)} onSave={salvo} onTermoAlterado={() => { void carregar(); carregarDat(); }} />}
    </div>
  );
}
