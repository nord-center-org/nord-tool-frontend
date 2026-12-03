import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { AlertTriangle, Check, ClipboardList, ExternalLink, Loader2, Pencil, Plus, Search, Settings2, Trash2, X } from "lucide-react";
import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { escadinhaService } from "@/react-app/services/EscadinhaService";
import { fvService as servico } from "@/react-app/services/FvService";
import { lerGrade, lerModeloEscadinha, type ModeloEscadinha } from "@/react-app/utils/escadinhaCury";
import type { Pavimento } from "@/react-app/utils/escadinha";
import {
  ciclosIniciados, FILTROS_VAZIOS, filtrar, lerListaFvs, linkValido, pendente, resumo, ROTULO_STATUS_FV, STATUS_FV, visaoPorCiclo,
  type ConfigCiclo, type FiltrosFv, type FvRegistro, type StatusFv,
} from "@/react-app/utils/fvs";
import { podeAcessar } from "@/react-app/utils/sessao";

interface TorreFv { id: number; nome: string; pavimentos: Pavimento[] }

const botao = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50";
const botaoPrimario = `${botao} bg-[#1A35E6] text-white hover:bg-blue-700`;
const botaoSecundario = `${botao} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`;
const mensagem = (e: unknown) => (e instanceof Error ? e.message : "Não deu certo. Tente de novo.");
const classeStatus = (s: StatusFv) => STATUS_FV.find(x => x.id === s)?.classe ?? "";

function Painel({ titulo, children, acoes }: { titulo: string; children: ReactNode; acoes?: ReactNode }) {
  return (
    <section aria-label={titulo} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-700">{titulo}</h3>
        {acoes}
      </div>
      {children}
    </section>
  );
}

/** "Configurar": as FVs que cada ciclo exige, uma por linha. Vale para os próximos inícios. */
function ConfigurarModal({ modelo, config, onFechar, onSalvo }: {
  modelo: ModeloEscadinha; config: ConfigCiclo[]; onFechar: () => void; onSalvo: () => void;
}) {
  const [ciclo, setCiclo] = useState(modelo.ciclos[0]?.id ?? "");
  const textoDe = useCallback((c: string) => (config.find(x => x.cdCiclo === c)?.fvs ?? []).join("\n"), [config]);
  const [texto, setTexto] = useState(() => textoDe(modelo.ciclos[0]?.id ?? ""));
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [salvos, setSalvos] = useState<string[]>([]);
  const lista = lerListaFvs(texto);
  const salvar = async () => {
    setSalvando(true);
    setErro(null);
    try {
      await servico.configurar(ciclo, lista);
      setSalvos(s => [...new Set([...s, ciclo])]);
      onSalvo();
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo="Configurar FVs por ciclo" onFechar={onFechar} largura="max-w-2xl">
      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <ul className="flex gap-1 overflow-x-auto sm:flex-col" aria-label="Ciclos">
          {modelo.ciclos.map(c => {
            const n = config.find(x => x.cdCiclo === c.id)?.fvs.length ?? 0;
            return (
              <li key={c.id}>
                <button type="button" onClick={() => { setCiclo(c.id); setTexto(textoDe(c.id)); setErro(null); }} aria-current={ciclo === c.id ? "true" : undefined}
                  className={`flex w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm ${ciclo === c.id ? "bg-blue-50 font-bold text-[#1A35E6]" : "text-slate-600 hover:bg-slate-50"}`}>
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.cor }} />{c.nome}
                  <span className="ml-auto text-xs text-slate-400">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div>
          <Campo rotulo={`FVs que o ${modelo.ciclos.find(c => c.id === ciclo)?.nome ?? "ciclo"} exige (uma por linha)`}
            dica="Vale para os próximos inícios do ciclo; as FVs já criadas não mudam.">
            <textarea value={texto} onChange={e => setTexto(e.target.value)} rows={10} aria-label="FVs do ciclo" className={classeInput}
              placeholder={"Ex.:\nFV-01 Fôrma de laje\nFV-02 Armação de laje\nFV-03 Concretagem"} />
          </Campo>
          <p className="mt-2 text-xs text-slate-500">{lista.length} FV{lista.length === 1 ? "" : "s"}{salvos.includes(ciclo) ? " · salvo" : ""}</p>
          {erro && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" className={botaoSecundario} onClick={onFechar}>Fechar</button>
            <button type="button" className={botaoPrimario} disabled={salvando} onClick={() => void salvar()}>
              {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Salvar ciclo
            </button>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}

/** Cadastro à mão ou edição de uma FV: nome, link do Snag e status. */
function FvModal({ inicial, torres, modelo, onFechar, onSalvo }: {
  inicial: FvRegistro | null; torres: TorreFv[]; modelo: ModeloEscadinha; onFechar: () => void; onSalvo: () => void;
}) {
  const [idTorre, setIdTorre] = useState(inicial?.idTorre ?? torres[0]?.id ?? 0);
  const torre = torres.find(t => t.id === idTorre);
  const [pavimento, setPavimento] = useState(inicial?.cdPavimento ?? torre?.pavimentos[0]?.id ?? "");
  const [ciclo, setCiclo] = useState(inicial?.cdCiclo ?? modelo.ciclos[0]?.id ?? "");
  const [nome, setNome] = useState(inicial?.nmFv ?? "");
  const [link, setLink] = useState(inicial?.txLink ?? "");
  const [status, setStatus] = useState<StatusFv>(inicial?.cdStatus ?? "PENDENTE_CRIAR");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) { setErro("Informe o nome da FV."); return; }
    if (!linkValido(link)) { setErro("O link do Snag precisa começar com http:// ou https://."); return; }
    setSalvando(true);
    setErro(null);
    try {
      const f = { nome, link: link.trim() || null, status };
      if (inicial) await servico.alterar(inicial.id, f);
      else await servico.cadastrar({ ...f, idTorre, pavimento, ciclo });
      onSalvo();
    } catch (x) {
      setErro(mensagem(x));
    } finally {
      setSalvando(false);
    }
  };
  return (
    <ModalBase titulo={inicial ? "Atualizar FV" : "Cadastrar FV"} onFechar={onFechar} largura="max-w-lg">
      <form onSubmit={e => void enviar(e)} className="space-y-3" noValidate>
        {inicial ? (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {inicial.nmTorre} · {torres.find(t => t.id === inicial.idTorre)?.pavimentos.find(p => p.id === inicial.cdPavimento)?.nome ?? inicial.cdPavimento} · {modelo.ciclos.find(c => c.id === inicial.cdCiclo)?.nome ?? inicial.cdCiclo}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo rotulo="Torre">
              <select aria-label="Torre" value={idTorre} onChange={e => { const id = Number(e.target.value); setIdTorre(id); setPavimento(torres.find(t => t.id === id)?.pavimentos[0]?.id ?? ""); }} className={classeInput}>
                {torres.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Pavimento">
              <select aria-label="Pavimento" value={pavimento} onChange={e => setPavimento(e.target.value)} className={classeInput}>
                {[...(torre?.pavimentos ?? [])].reverse().map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Ciclo">
              <select aria-label="Ciclo" value={ciclo} onChange={e => setCiclo(e.target.value)} className={classeInput}>
                {modelo.ciclos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </Campo>
          </div>
        )}
        <Campo rotulo="Nome da FV"><input value={nome} onChange={e => setNome(e.target.value)} className={classeInput} aria-label="Nome da FV" /></Campo>
        <Campo rotulo="Link no Snag" dica="Com o link, uma FV pendente passa a Aberta.">
          <input value={link} onChange={e => setLink(e.target.value)} placeholder="https://…" inputMode="url" className={classeInput} aria-label="Link no Snag" />
        </Campo>
        <Campo rotulo="Status (manual)">
          <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value as StatusFv)} className={classeInput}>
            {STATUS_FV.map(s => <option key={s.id} value={s.id}>{s.rotulo}</option>)}
          </select>
        </Campo>
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className={botaoSecundario} onClick={onFechar}>Cancelar</button>
          <button type="submit" className={botaoPrimario} disabled={salvando}>{salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Salvar FV</button>
        </div>
      </form>
    </ModalBase>
  );
}

/**
 * Controle de FVs por ciclo da Escadinha: cada ciclo exige uma lista de FVs; quando o ciclo começa num pavimento
 * (primeira atividade marcada na Escadinha), as FVs dele aparecem como "pendente criar" até receberem o link do Snag.
 */
export default function Fvs() {
  const { usuario } = useAuth();
  const { idObra, obra } = useObra();
  const podeEditar = podeAcessar(usuario?.permissoes, "FVS", "ESCRITA");
  const [modelo, setModelo] = useState<ModeloEscadinha | null>(null);
  const [torres, setTorres] = useState<TorreFv[]>([]);
  const [config, setConfig] = useState<ConfigCiclo[]>([]);
  const [registros, setRegistros] = useState<FvRegistro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [f, setF] = useState<FiltrosFv>(FILTROS_VAZIOS);
  const [configurando, setConfigurando] = useState(false);
  const [editando, setEditando] = useState<FvRegistro | null | "nova">(null);
  const filtro = <K extends keyof FiltrosFv>(k: K, v: FiltrosFv[K]) => setF(a => ({ ...a, [k]: v }));

  const carregar = useCallback(async (sincronizar: boolean) => {
    if (idObra == null) return;
    setErro(null);
    try {
      const [esc, cfg] = await Promise.all([escadinhaService.carregar(), servico.config()]);
      const m = lerModeloEscadinha(esc.modelo);
      setModelo(m);
      setConfig(cfg);
      setTorres(esc.torres.map(t => ({ id: t.idTorre, nome: t.nmTorre, pavimentos: t.config?.pavimentos ?? [] })));
      // Ciclos que começaram na Escadinha e ainda não viraram pendências (a marcação pode ter vindo de outra tela).
      if (sincronizar) {
        const inicios = esc.torres.flatMap(t => ciclosIniciados(m, t.idTorre, lerGrade(t.grade)));
        if (inicios.length) {
          const r = await servico.registrarInicios(inicios);
          if (r.pendencias > 0) setAviso(`${r.novos} ciclo${r.novos > 1 ? "s" : ""} começou na Escadinha: ${r.pendencias} FV${r.pendencias > 1 ? "s" : ""} pendente${r.pendencias > 1 ? "s" : ""} de criar.`);
        }
      }
      setRegistros(await servico.registros());
    } catch (x) {
      setErro(mensagem(x));
    } finally {
      setCarregando(false);
    }
  }, [idObra]);
  useEffect(() => { setCarregando(true); void carregar(true); }, [carregar]);
  useEffect(() => { if (f.idTorre == null && torres[0]) setF(a => ({ ...a, idTorre: torres[0].id })); }, [torres, f.idTorre]);

  const torre = torres.find(t => t.id === f.idTorre) ?? null;
  const nomeCiclo = (id: string) => modelo?.ciclos.find(c => c.id === id)?.nome ?? id;
  const corCiclo = (id: string) => modelo?.ciclos.find(c => c.id === id)?.cor ?? "#94a3b8";
  const nomePav = (t: number, id: string) => torres.find(x => x.id === t)?.pavimentos.find(p => p.id === id)?.nome ?? id;
  const visiveis = useMemo(() => filtrar(registros, f), [registros, f]);
  const daTorre = useMemo(() => registros.filter(r => r.idTorre === f.idTorre), [registros, f.idTorre]);
  const totais = resumo(daTorre);
  const visao = useMemo(() => (torre ? visaoPorCiclo(registros, torre.id) : new Map()), [registros, torre]);
  const pavimentosComFv = torre ? [...torre.pavimentos].reverse().filter(p => visao.has(p.id)) : [];
  const ciclosComFv = modelo ? modelo.ciclos.filter(c => pavimentosComFv.some(p => visao.get(p.id)?.has(c.id))) : [];
  const ciclosSemConfig = modelo ? modelo.ciclos.filter(c => !(config.find(x => x.cdCiclo === c.id)?.fvs.length)) : [];

  const excluir = async (x: FvRegistro) => {
    if (!window.confirm(`Excluir a FV "${x.nmFv}"?`)) return;
    try { await servico.excluir(x.id); await carregar(false); } catch (e) { setErro(mensagem(e)); }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <CabecalhoPagina icone={ClipboardList} titulo="Controle de FVs"
        subtitulo={`O que falta abrir no Snag em cada ciclo da Escadinha${obra ? ` · ${obra.nmObra}` : ""}`}
        acoes={podeEditar && modelo && (
          <>
            <button type="button" className={botaoSecundario} onClick={() => setConfigurando(true)}><Settings2 className="h-4 w-4" />Configurar</button>
            {torres.length > 0 && <button type="button" className={botaoPrimario} onClick={() => setEditando("nova")}><Plus className="h-4 w-4" />Cadastrar FV</button>}
          </>
        )} />

      {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {aviso && (
        <p role="status" className="mb-4 flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800">
          {aviso}<button type="button" aria-label="Fechar aviso" onClick={() => setAviso(null)}><X className="h-4 w-4" /></button>
        </p>
      )}

      {carregando ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
      ) : !torres.length ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Monte a torre na Escadinha para controlar as FVs dos ciclos.</p>
      ) : (
        <div className="space-y-4">
          {podeEditar && ciclosSemConfig.length > 0 && (
            <p className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              {ciclosSemConfig.length === modelo!.ciclos.length
                ? "Nenhum ciclo tem FVs configuradas ainda. Use Configurar para dizer quais FVs cada ciclo exige."
                : `Sem FVs configuradas: ${ciclosSemConfig.map(c => c.nome).join(", ")}.`}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {torres.map(t => (
              <button key={t.id} type="button" onClick={() => setF(a => ({ ...a, idTorre: t.id, pavimento: "", ciclo: "" }))} aria-current={f.idTorre === t.id ? "true" : undefined}
                className={`rounded-xl px-4 py-2 text-sm font-bold ${f.idTorre === t.id ? "bg-[#1A35E6] text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{t.nome}</button>
            ))}
            <span className="ml-auto flex flex-wrap gap-2 text-xs" data-resumo>
              {STATUS_FV.filter(s => totais[s.id] > 0).map(s => <span key={s.id} className={`rounded-full px-2 py-0.5 font-bold ${s.classe}`}>{totais[s.id]} {s.rotulo.toLowerCase()}</span>)}
            </span>
          </div>

          <Painel titulo="Visão por ciclo">
            {pavimentosComFv.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">Nenhum ciclo desta torre começou com FVs configuradas. As pendências aparecem quando o ciclo é iniciado na Escadinha.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="text-sm" data-visao>
                  <thead><tr>
                    <th className="sticky left-0 bg-white px-2 py-1 text-left text-xs uppercase text-slate-500">Pavimento</th>
                    {ciclosComFv.map(c => (
                      <th key={c.id} className="px-1 py-1 text-xs font-bold text-slate-600"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: c.cor }} />{c.nome}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {pavimentosComFv.map(p => (
                      <tr key={p.id}>
                        <td className="sticky left-0 whitespace-nowrap bg-white px-2 py-1 font-semibold text-slate-700">{p.nome}</td>
                        {ciclosComFv.map(c => {
                          const v = visao.get(p.id)?.get(c.id);
                          if (!v) return <td key={c.id} className="px-1 py-1"><span className="block h-9 min-w-[72px] rounded-lg bg-slate-50" /></td>;
                          const ativo = f.pavimento === p.id && f.ciclo === c.id;
                          return (
                            <td key={c.id} className="px-1 py-1">
                              <button type="button" data-celula={`${p.id}|${c.id}`} title={`${p.nome} · ${c.nome}: ${v.pendentes} pendente(s) de ${v.total}`}
                                onClick={() => setF(a => (ativo ? { ...a, pavimento: "", ciclo: "" } : { ...a, pavimento: p.id, ciclo: c.id }))}
                                className={`block h-9 w-full min-w-[72px] rounded-lg px-2 text-xs font-bold ${v.pendentes ? "bg-red-50 text-red-700 ring-1 ring-red-200" : v.aprovadas === v.total ? "bg-teal-50 text-teal-700" : "bg-blue-50 text-[#1A35E6]"} ${ativo ? "ring-2 ring-[#1A35E6]" : ""}`}>
                                {v.pendentes ? `${v.pendentes} pendente${v.pendentes > 1 ? "s" : ""}` : `${v.total} ok`}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Painel>

          <Painel titulo="FVs" acoes={
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={f.soPendentes} onChange={e => filtro("soPendentes", e.target.checked)} className="h-4 w-4 rounded" />Só pendentes de criar
            </label>
          }>
            <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input value={f.busca} onChange={e => filtro("busca", e.target.value)} placeholder="Buscar FV" aria-label="Buscar FV" className={`${classeInput} pl-9`} />
              </div>
              <select aria-label="Filtrar ciclo" value={f.ciclo} onChange={e => filtro("ciclo", e.target.value)} className={classeInput}>
                <option value="">Ciclo: todos</option>
                {modelo?.ciclos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <select aria-label="Filtrar pavimento" value={f.pavimento} onChange={e => filtro("pavimento", e.target.value)} className={classeInput}>
                <option value="">Pavimento: todos</option>
                {[...(torre?.pavimentos ?? [])].reverse().map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
              <select aria-label="Filtrar status" value={f.status} onChange={e => filtro("status", e.target.value as FiltrosFv["status"])} className={classeInput}>
                <option value="">Status: todos</option>
                {STATUS_FV.map(s => <option key={s.id} value={s.id}>{s.rotulo}</option>)}
              </select>
            </div>
            {visiveis.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">{daTorre.length ? "Nenhuma FV com esses filtros." : "Nenhuma FV nesta torre ainda."}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {visiveis.map(x => (
                  <li key={x.id} data-fv={`${x.cdPavimento}|${x.cdCiclo}|${x.nmFv}`} data-status={x.cdStatus}
                    className={`flex flex-wrap items-center gap-3 py-2.5 ${pendente(x) ? "-mx-2 rounded-xl bg-red-50/50 px-2" : ""}`}>
                    <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: corCiclo(x.cdCiclo) }} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800">{x.nmFv}{!x.automatica && <span className="ml-2 text-[10px] font-bold uppercase text-slate-400">manual</span>}</p>
                      <p className="text-xs text-slate-500">{nomePav(x.idTorre, x.cdPavimento)} · {nomeCiclo(x.cdCiclo)}{x.nmUsuario ? ` · ${x.nmUsuario}` : ""}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${classeStatus(x.cdStatus)}`}>{ROTULO_STATUS_FV[x.cdStatus]}</span>
                    {x.txLink && (
                      <a href={x.txLink} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#1A35E6] hover:bg-blue-50">
                        <ExternalLink className="h-3.5 w-3.5" />Snag
                      </a>
                    )}
                    {podeEditar && (
                      <span className="flex gap-1">
                        <button type="button" aria-label={`Atualizar ${x.nmFv}`} onClick={() => setEditando(x)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
                        <button type="button" aria-label={`Excluir ${x.nmFv}`} onClick={() => void excluir(x)} className="rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Painel>
        </div>
      )}

      {configurando && modelo && <ConfigurarModal modelo={modelo} config={config} onFechar={() => setConfigurando(false)} onSalvo={() => void carregar(true)} />}
      {editando && modelo && (
        <FvModal inicial={editando === "nova" ? null : editando} torres={torres} modelo={modelo} onFechar={() => setEditando(null)}
          onSalvo={() => { setEditando(null); void carregar(false); }} />
      )}
    </div>
  );
}
