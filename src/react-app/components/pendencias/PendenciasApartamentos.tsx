import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, ChevronDown, Loader2, Search } from "lucide-react";

import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import CampoFoto, { type FotoEscolhida } from "@/react-app/components/pendencias/CampoFoto";
import FotoPendencia from "@/react-app/components/pendencias/FotoPendencia";
import { apartamentoVistoriaService } from "@/react-app/services/ApartamentoVistoriaService";
import { escadinhaService, type TorreServidor } from "@/react-app/services/EscadinhaService";
import { pendenciaApartamentoService as servico } from "@/react-app/services/PendenciaApartamentoService";
import type { ApartamentoVistoriaDto } from "@/shared/types";
import { CATEGORIAS_ENTREGA, categoriaDoStatus } from "@/react-app/utils/dashboardStats";
import type { Lado } from "@/react-app/utils/escadinha";
import {
  LEGENDA, avaliarGrade, chaveCelula, lerGrade, lerModeloEscadinha, linhasDaGrade, type Grade, type ModeloEscadinha,
} from "@/react-app/utils/escadinhaCury";
import {
  andarDoApartamento, pavimentoDoAndar, quando, ultimaPorCelula, ultimoLugar, type MarcacaoApartamento, type ResumoApartamento, type SituacaoMarcacao,
} from "@/react-app/utils/pendenciasApartamento";
import { hojeIso } from "@/react-app/utils/pendenciasCanteiro";

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);
const ROTULO = Object.fromEntries(LEGENDA.map(l => [l.status, l])) as Record<string, (typeof LEGENDA)[number]>;
const ESTILO_CATEGORIA: Record<string, string> = {
  nao_liberados: "bg-slate-100 text-slate-600", agendados: "bg-blue-50 text-blue-700", liberados: "bg-sky-50 text-sky-700",
  aprovados: "bg-emerald-50 text-emerald-700", reprovados: "bg-red-50 text-red-700", pendentes: "bg-amber-50 text-amber-800", outros: "bg-slate-100 text-slate-600",
};

interface Escadinha { torres: (TorreServidor & { gradeLida: Grade })[]; modelo: ModeloEscadinha }

function Marcar({ alvo, onFechar, onFeito }: {
  alvo: { idApartamento: number; idTorre: number; chave: string; atividade: string; situacao: SituacaoMarcacao; apartamento: string };
  onFechar: () => void; onFeito: (m: MarcacaoApartamento) => void;
}) {
  const [foto, setFoto] = useState<FotoEscolhida | null>(null);
  const [descricao, setDescricao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const pendencia = alvo.situacao === "PENDENCIA";
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (pendencia && !descricao.trim()) return setErro("Descreva a pendência.");
    setSalvando(true);
    try {
      onFeito(await servico.marcar({ ...alvo, descricao, foto }));
    } catch (e) {
      setErro(mensagem(e, "Não foi possível salvar a marcação."));
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo={pendencia ? "Marcar com pendência" : "Marcar como concluída"} onFechar={onFechar} largura="max-w-lg">
      <form onSubmit={e => void enviar(e)} className="space-y-4">
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <p className="text-sm text-slate-600"><b>{alvo.apartamento}</b> — {alvo.atividade}</p>
        <p className="text-xs text-slate-500">Na Escadinha, a célula vira <b>{pendencia ? "Em execução" : "Executado"}</b> na hora.</p>
        <CampoFoto rotulo="Foto" valor={foto} onMudar={setFoto} onErro={setErro} />
        <Campo rotulo={pendencia ? "Descrição da pendência *" : "Descrição (opcional)"}>
          <textarea value={descricao} onChange={e => setDescricao(e.target.value)} maxLength={1000} rows={3} className={classeInput} placeholder={pendencia ? "O que falta ou precisa ser refeito" : ""} />
        </Campo>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onFechar} className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100">Cancelar</button>
          <button type="submit" disabled={salvando} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-60 ${pendencia ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>
            {salvando && <Loader2 className="h-4 w-4 animate-spin" />} {pendencia ? "Salvar pendência" : "Salvar concluída"}
          </button>
        </div>
      </form>
    </ModalBase>
  );
}

function Detalhe({ apto, escadinha, podeEditar, onVoltar, onMarcado }: {
  apto: ApartamentoVistoriaDto; escadinha: Escadinha; podeEditar: boolean; onVoltar: () => void;
  onMarcado: (m: MarcacaoApartamento) => void;
}) {
  const [marcacoes, setMarcacoes] = useState<MarcacaoApartamento[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [idTorre, setIdTorre] = useState<number | null>(null);
  const [idPavimento, setIdPavimento] = useState<string>("");
  const [lado, setLado] = useState<Lado>("A");
  const [alvo, setAlvo] = useState<{ chave: string; atividade: string; situacao: SituacaoMarcacao } | null>(null);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const hoje = hojeIso();

  useEffect(() => {
    let vivo = true;
    servico.marcacoes(apto.idApartamentoVistoria).then(lista => {
      if (!vivo) return;
      setMarcacoes(lista);
      const ultimo = ultimoLugar(lista);
      const torre = escadinha.torres.find(t => t.idTorre === ultimo?.idTorre) ?? escadinha.torres[0];
      if (!torre) return;
      setIdTorre(torre.idTorre);
      const pavs = linhasDaGrade(torre.config).map(l => l.pavimento);
      const pav = ultimo && torre.idTorre === ultimo.idTorre ? pavs.find(p => p.id === ultimo.idPavimento) : pavimentoDoAndar(pavs, andarDoApartamento(apto.nmApartamentoVistoria));
      setIdPavimento((pav ?? pavs[pavs.length - 1])?.id ?? "");
      if (ultimo) setLado(ultimo.lado);
    }).catch(e => { if (vivo) setErro(mensagem(e, "Não foi possível carregar o histórico do apartamento.")); });
    return () => { vivo = false; };
  }, [apto, escadinha.torres]);

  const torre = escadinha.torres.find(t => t.idTorre === idTorre) ?? null;
  const linhas = useMemo(() => (torre ? linhasDaGrade(torre.config) : []), [torre]);
  const pavimentos = useMemo(() => { const v = new Map<string, string>(); for (const l of [...linhas].reverse()) v.set(l.pavimento.id, l.pavimento.nome); return [...v]; }, [linhas]);
  const avaliacao = useMemo(() => (torre ? avaliarGrade(escadinha.modelo, linhas, torre.gradeLida, torre.config.inicioObra, hoje) : new Map()), [torre, escadinha.modelo, linhas, hoje]);
  const ultimas = useMemo(() => (torre ? ultimaPorCelula(marcacoes ?? [], torre.idTorre) : new Map<string, MarcacaoApartamento>()), [marcacoes, torre]);

  const feito = (m: MarcacaoApartamento) => { setMarcacoes(l => [m, ...(l ?? [])]); setAlvo(null); onMarcado(m); };
  const alternar = (id: string) => setAbertos(a => { const n = new Set(a); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div className="space-y-4">
      <button type="button" onClick={onVoltar} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /> Apartamentos</button>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="text-xl font-black text-slate-800">{apto.nmApartamentoVistoria}</h3>
        <p className="text-sm text-slate-500">{apto.nmStatusVistoria ?? "Sem status"}</p>
        {escadinha.torres.length === 0 ? (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Esta obra ainda não tem torre na Escadinha. Cadastre a torre lá para as atividades aparecerem aqui.</p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Campo rotulo="Torre">
              <select value={idTorre ?? ""} onChange={e => { setIdTorre(Number(e.target.value)); setIdPavimento(""); }} className={classeInput}>
                {escadinha.torres.map(t => <option key={t.idTorre} value={t.idTorre}>{t.nmTorre}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Pavimento">
              <select value={idPavimento} onChange={e => setIdPavimento(e.target.value)} className={classeInput} aria-label="Pavimento">
                <option value="" disabled>Escolha</option>
                {pavimentos.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Lado">
              <select value={lado} onChange={e => setLado(e.target.value as Lado)} className={classeInput} aria-label="Lado">
                <option value="A">Lado A</option><option value="B">Lado B</option>
              </select>
            </Campo>
          </div>
        )}
      </div>

      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {marcacoes === null && !erro && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Carregando…</p>}

      {torre && idPavimento && marcacoes && (
        <section aria-label="Atividades da Escadinha" className="space-y-3">
          {escadinha.modelo.ciclos.map(ciclo => {
            const aberto = abertos.has(ciclo.id);
            const itens = ciclo.atividades.map(a => {
              const chave = chaveCelula(idPavimento, lado, a.id);
              return { a, chave, av: avaliacao.get(chave), ultima: ultimas.get(chave) };
            });
            const pend = itens.filter(i => i.ultima?.cdSituacao === "PENDENCIA").length;
            const feitas = itens.filter(i => i.av?.status === "executado" || i.av?.status === "na").length;
            return (
              <div key={ciclo.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button type="button" onClick={() => alternar(ciclo.id)} aria-expanded={aberto} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: ciclo.cor }} />
                  <span className="min-w-0 flex-1 font-bold text-slate-800">{ciclo.nome}</span>
                  {pend > 0 && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800">{pend} pendência{pend > 1 ? "s" : ""}</span>}
                  <span className="text-xs font-bold tabular-nums text-slate-500">{feitas}/{itens.length}</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${aberto ? "rotate-180" : ""}`} />
                </button>
                {aberto && (
                  <ul className="divide-y divide-slate-100 border-t border-slate-100">
                    {itens.map(({ a, chave, av, ultima }) => {
                      const leg = ROTULO[av?.status ?? "vazio"];
                      return (
                        <li key={a.id} data-atividade={a.id} className="flex flex-wrap items-center gap-2 px-4 py-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-700">{a.nome}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                              <span data-status className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full border border-slate-300" style={{ background: leg?.cor }} />{leg?.rotulo}</span>
                              {ultima && <span>· {ultima.cdSituacao === "PENDENCIA" ? "Pendência" : "Concluída"} em {quando(ultima.dhCriacao)}{ultima.nmUsuario ? ` por ${ultima.nmUsuario}` : ""}</span>}
                            </p>
                            {ultima?.cdSituacao === "PENDENCIA" && ultima.txDescricao && <p className="mt-1 text-xs text-amber-800">{ultima.txDescricao}</p>}
                          </div>
                          {podeEditar && (
                            <div className="flex gap-1.5">
                              <button type="button" onClick={() => setAlvo({ chave, atividade: a.nome, situacao: "CONCLUIDA" })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" /> Concluída</button>
                              <button type="button" onClick={() => setAlvo({ chave, atividade: a.nome, situacao: "PENDENCIA" })} className="inline-flex items-center gap-1 rounded-lg border border-amber-300 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-50"><AlertCircle className="h-3.5 w-3.5" /> Pendência</button>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </section>
      )}

      {marcacoes && marcacoes.length > 0 && (
        <section aria-label="Histórico do apartamento" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h4 className="mb-3 text-sm font-black uppercase tracking-wider text-slate-500">Histórico</h4>
          <ol className="space-y-3">
            {marcacoes.map(m => (
              <li key={m.id} className="flex gap-3">
                {m.temFoto ? <FotoPendencia idRegistro={m.id} rotulo={quando(m.dhCriacao).slice(0, 5)} carregar={servico.foto} className="h-20 w-28 shrink-0" /> : <div className="h-20 w-28 shrink-0 rounded-xl bg-slate-50" />}
                <div className="min-w-0 text-sm">
                  <p className="font-bold text-slate-700">{m.cdSituacao === "PENDENCIA" ? "Pendência" : "Concluída"} · {m.nmAtividade}</p>
                  <p className="text-xs text-slate-500">{quando(m.dhCriacao)}{m.nmUsuario ? ` · ${m.nmUsuario}` : ""} · {m.cdCelula.split("|").slice(0, 2).join(" · lado ")}</p>
                  {m.txDescricao && <p className="mt-1 text-slate-600">{m.txDescricao}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {alvo && torre && (
        <Marcar alvo={{ ...alvo, idApartamento: apto.idApartamentoVistoria, idTorre: torre.idTorre, apartamento: apto.nmApartamentoVistoria }} onFechar={() => setAlvo(null)} onFeito={feito} />
      )}
    </div>
  );
}

/** Subaba Apartamentos: a base da Entrega com as atividades da Escadinha de cada apartamento. */
export default function PendenciasApartamentos({ podeEditar, idObra }: { podeEditar: boolean; idObra: number | null }) {
  const [apartamentos, setApartamentos] = useState<ApartamentoVistoriaDto[] | null>(null);
  const [resumo, setResumo] = useState<Map<number, ResumoApartamento>>(new Map());
  const [escadinha, setEscadinha] = useState<Escadinha | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    if (idObra === null) return;
    setErro(null);
    setApartamentos(null);
    try {
      const [aptos, res, esc] = await Promise.all([apartamentoVistoriaService.listar(), servico.resumo(), escadinhaService.carregar()]);
      setApartamentos(aptos);
      setResumo(new Map(res.map(r => [r.idApartamento, r])));
      setEscadinha({ modelo: lerModeloEscadinha(esc.modelo), torres: esc.torres.map(t => ({ ...t, gradeLida: lerGrade(t.grade) })) });
    } catch (e) {
      setErro(mensagem(e, "Não foi possível carregar os apartamentos."));
    }
  }, [idObra]);
  useEffect(() => { void carregar(); }, [carregar]);

  const visiveis = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return (apartamentos ?? []).filter(a => !t || a.nmApartamentoVistoria.toLowerCase().includes(t) || (a.nmStatusVistoria ?? "").toLowerCase().includes(t))
      .sort((a, b) => a.nmApartamentoVistoria.localeCompare(b.nmApartamentoVistoria, "pt-BR", { numeric: true }));
  }, [apartamentos, busca]);

  // A marcação muda a célula da Escadinha no servidor; aqui a cópia local acompanha.
  const marcado = (m: MarcacaoApartamento) => {
    setEscadinha(e => e && ({ ...e, torres: e.torres.map(t => (t.idTorre !== m.idTorre ? t : {
      ...t, gradeLida: { ...t.gradeLida, [m.cdCelula]: { s: m.cdSituacao === "CONCLUIDA" ? "E" : "X", d: m.dhCriacao.slice(0, 10) } },
    })) }));
    void servico.resumo().then(r => setResumo(new Map(r.map(x => [x.idApartamento, x])))).catch(() => undefined);
  };

  const apto = (apartamentos ?? []).find(a => a.idApartamentoVistoria === aberto);
  if (apto && escadinha) return <Detalhe apto={apto} escadinha={escadinha} podeEditar={podeEditar} onVoltar={() => setAberto(null)} onMarcado={marcado} />;

  return (
    <div className="space-y-4">
      <label className="relative block max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar apartamento ou status" aria-label="Buscar apartamento" className={`${classeInput} pl-9`} />
      </label>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro} <button type="button" className="ml-2 font-bold underline" onClick={() => void carregar()}>Tentar de novo</button></p>}
      {apartamentos === null && !erro && <p className="flex items-center gap-2 py-10 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Carregando apartamentos…</p>}
      {apartamentos !== null && visiveis.length === 0 && <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">{apartamentos.length ? "Nenhum apartamento com esse filtro." : "A obra ainda não tem apartamentos na Entrega."}</p>}
      <section aria-label="Apartamentos" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visiveis.map(a => {
          const cat = categoriaDoStatus(a.nmStatusVistoria);
          const r = resumo.get(a.idApartamentoVistoria);
          return (
            <button key={a.idApartamentoVistoria} type="button" data-apartamento={a.nmApartamentoVistoria} onClick={() => setAberto(a.idApartamentoVistoria)}
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm hover:border-blue-300">
              <div className="min-w-0">
                <p className="font-black text-slate-800">{a.nmApartamentoVistoria}</p>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${ESTILO_CATEGORIA[cat]}`}>{a.nmStatusVistoria ?? CATEGORIAS_ENTREGA.find(c => c.chave === cat)?.rotulo ?? "—"}</span>
              </div>
              <div className="text-right text-xs">
                {r && r.qtPendencias > 0 && <p className="font-bold text-amber-700">{r.qtPendencias} pendência{r.qtPendencias > 1 ? "s" : ""}</p>}
                {r && r.qtConcluidas > 0 && <p className="text-emerald-700">{r.qtConcluidas} concluída{r.qtConcluidas > 1 ? "s" : ""}</p>}
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
