import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, FileStack, FolderKanban, Layers, Loader2, Plus, Repeat, Search, Trash2, UserCheck, X } from "lucide-react";
import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { projetoService as servico } from "@/react-app/services/ProjetoService";
import { podeAcessar } from "@/react-app/utils/sessao";
import {
  buscarPessoas, contarPor, dataHoraBr, ENTREGA_VAZIA, FILTROS_VAZIOS, filtrar, folhasComReentrega, opcoes, ordinal, pessoaDaLista, proximaEntrega,
  resumo, validarEntrega, type Contagem, type EntregaProjeto, type FiltrosEntrega, type NovaEntrega, type PessoaTrc,
} from "@/react-app/utils/projetos";

const botao = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50";
const botaoPrimario = `${botao} bg-[#1A35E6] text-white hover:bg-blue-700`;
const botaoSecundario = `${botao} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`;
const mensagem = (e: unknown) => (e instanceof Error ? e.message : "Não deu certo. Tente de novo.");

function Painel({ titulo, children, acoes, className = "" }: { titulo: string; children: ReactNode; acoes?: ReactNode; className?: string }) {
  return (
    <section aria-label={titulo} className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-700">{titulo}</h3>
        {acoes}
      </div>
      {children}
    </section>
  );
}

/** Selo da ordem da entrega: a 1ª é discreta; da 2ª em diante, em destaque. */
function SeloEntrega({ n }: { n: number }) {
  return (
    <span data-ordem={n} className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${n > 1 ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"}`}>
      {ordinal(n)}
    </span>
  );
}

/** Campo "Liberado para": busca só na base do TRC ativo, com a função ao lado. */
function CampoPessoa({ pessoas, valor, onMudar }: { pessoas: PessoaTrc[]; valor: string; onMudar: (v: string) => void }) {
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState<string | null>(null);
  const sugestoes = useMemo(() => buscarPessoas(pessoas, valor), [pessoas, valor]);
  const escolhida = pessoaDaLista(pessoas, valor);
  const caixa = useRef<HTMLDivElement>(null);
  const listaId = useId();
  const opcaoId = (nome: string) => `${listaId}-opcao-${encodeURIComponent(nome)}`;
  const expandido = aberto && sugestoes.length > 0;
  const indiceAtivo = expandido ? Math.max(0, sugestoes.findIndex(p => p.nmFuncionario === ativo)) : -1;
  const opcaoAtiva = sugestoes[indiceAtivo];
  const idAtivo = opcaoAtiva ? opcaoId(opcaoAtiva.nmFuncionario) : undefined;
  useEffect(() => {
    if (ativo && idAtivo) document.getElementById(idAtivo)?.scrollIntoView({ block: "nearest" });
  }, [ativo, idAtivo]);
  const fechar = () => { setAberto(false); setAtivo(null); };
  const escolher = (p: PessoaTrc) => { onMudar(p.nmFuncionario); fechar(); };
  return (
    <div ref={caixa} className="relative" onBlur={e => { if (!caixa.current?.contains(e.relatedTarget as Node)) fechar(); }}>
      <input role="combobox" aria-expanded={expandido} aria-controls={expandido ? listaId : undefined}
        aria-activedescendant={idAtivo} aria-autocomplete="list"
        aria-label="Liberado para" autoComplete="off"
        value={valor} placeholder="Digite o nome ou a função" className={`${classeInput} ${escolhida ? "pr-9" : ""}`}
        onFocus={() => setAberto(true)}
        onChange={e => { onMudar(e.target.value); setAberto(true); setAtivo(null); }}
        onKeyDown={e => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && sugestoes.length > 0) {
            e.preventDefault();
            const delta = e.key === "ArrowDown" ? 1 : -1;
            const proximo = expandido ? Math.max(0, Math.min(indiceAtivo + delta, sugestoes.length - 1))
              : delta > 0 ? 0 : sugestoes.length - 1;
            const nome = sugestoes[proximo].nmFuncionario;
            setAberto(true);
            setAtivo(nome);
          } else if (e.key === "Enter" && opcaoAtiva) {
            e.preventDefault();
            escolher(opcaoAtiva);
          } else if (e.key === "Escape" && aberto) {
            // O primeiro Esc fecha as sugestões, não o modal de entrega.
            e.stopPropagation();
            fechar();
          }
        }} />
      {escolhida && <UserCheck className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-teal-600" aria-hidden />}
      {expandido && (
        <ul id={listaId} role="listbox" aria-label="Pessoas ativas no TRC" className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
          {sugestoes.map((p, i) => (
            <li key={p.nmFuncionario} id={opcaoId(p.nmFuncionario)} role="option" aria-selected={i === indiceAtivo}
              onMouseDown={e => e.preventDefault()} onClick={() => escolher(p)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-2 text-sm ${i === indiceAtivo ? "bg-blue-50" : "hover:bg-slate-50"}`}>
              <span className="font-semibold text-slate-800">{p.nmFuncionario}</span>
              <span className="truncate text-xs text-slate-500">{p.nmFuncao ?? "—"}</span>
            </li>
          ))}
        </ul>
      )}
      {aberto && !expandido && (
        <p role="status" className="absolute z-10 mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-lg">
          {pessoas.length ? "Ninguém ativo no TRC com esse nome." : "O TRC da obra ainda não foi importado (tela Treinamentos)."}
        </p>
      )}
    </div>
  );
}

function NovaEntregaModal({ pessoas, entregas, onFechar, onSalva }: {
  pessoas: PessoaTrc[]; entregas: EntregaProjeto[]; onFechar: () => void; onSalva: (e: EntregaProjeto) => void;
}) {
  const [f, setF] = useState<NovaEntrega>(ENTREGA_VAZIA);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const campo = (k: keyof NovaEntrega, v: string) => setF(a => ({ ...a, [k]: v }));
  const pessoa = pessoaDaLista(pessoas, f.liberadoPara);
  const ordem = pessoa && f.projeto.trim() && f.folha.trim() ? proximaEntrega(entregas, f.projeto, f.folha, pessoa.nmFuncionario) : null;
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const problema = validarEntrega(f, pessoas);
    if (problema) { setErro(problema); return; }
    setSalvando(true);
    setErro(null);
    try { onSalva(await servico.registrar({ ...f, liberadoPara: pessoa!.nmFuncionario })); } catch (x) { setErro(mensagem(x)); } finally { setSalvando(false); }
  };
  return (
    <ModalBase titulo="Nova entrega" onFechar={onFechar} largura="max-w-lg">
      <form onSubmit={e => void enviar(e)} className="space-y-3" noValidate>
        <Campo rotulo="Projeto">
          <input list="projetos-existentes" value={f.projeto} onChange={e => campo("projeto", e.target.value)} placeholder="Ex.: Estrutura Torre 1" className={classeInput} aria-label="Projeto" />
        </Campo>
        <datalist id="projetos-existentes">{opcoes(entregas, "nmProjeto").map(p => <option key={p} value={p} />)}</datalist>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Disciplina">
            <input list="disciplinas-existentes" value={f.disciplina} onChange={e => campo("disciplina", e.target.value)} placeholder="Ex.: Estrutura" className={classeInput} aria-label="Disciplina" />
          </Campo>
          <Campo rotulo="Folha">
            <input value={f.folha} onChange={e => campo("folha", e.target.value)} placeholder="Ex.: EST-03" className={classeInput} aria-label="Folha" />
          </Campo>
        </div>
        <datalist id="disciplinas-existentes">
          {[...new Set(["Arquitetura", "Estrutura", "Elétrica", "Hidráulica", "Fôrma", "Armação", ...opcoes(entregas, "nmDisciplina")])].map(d => <option key={d} value={d} />)}
        </datalist>
        <Campo rotulo="Liberado para" dica="Só aparece quem está ativo no TRC da obra.">
          <CampoPessoa pessoas={pessoas} valor={f.liberadoPara} onMudar={v => campo("liberadoPara", v)} />
        </Campo>
        {ordem && (
          <p data-aviso-ordem={ordem} className={`rounded-xl px-3 py-2 text-sm ${ordem > 1 ? "bg-amber-50 font-bold text-amber-800" : "bg-slate-50 text-slate-600"}`}>
            {ordem > 1 ? `Atenção: será a ${ordinal(ordem)} desta folha para ${pessoa!.nmFuncionario}.` : `Primeira entrega desta folha para ${pessoa!.nmFuncionario}.`}
          </p>
        )}
        <Campo rotulo="Observação (opcional)">
          <input value={f.observacao} onChange={e => campo("observacao", e.target.value)} placeholder="Ex.: revisão B" className={classeInput} aria-label="Observação" />
        </Campo>
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" className={botaoSecundario} onClick={onFechar}>Cancelar</button>
          <button type="submit" className={botaoPrimario} disabled={salvando}>{salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Registrar entrega</button>
        </div>
      </form>
    </ModalBase>
  );
}

function Barras({ dados, cor }: { dados: Contagem[]; cor: string }) {
  const maior = Math.max(1, ...dados.map(d => d.total));
  if (!dados.length) return <p className="py-6 text-center text-sm text-slate-400">Sem entregas com os filtros atuais.</p>;
  return (
    <ul className="space-y-3">
      {dados.slice(0, 8).map(d => (
        <li key={d.nome}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-semibold text-slate-700" title={d.nome}>{d.nome}</span>
            <span className="shrink-0 font-bold tabular-nums text-slate-800">{d.total}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full" style={{ width: `${(d.total / maior) * 100}%`, background: cor }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Indicador({ icone: Icone, rotulo, valor, destaque }: { icone: typeof Layers; rotulo: string; valor: number; destaque?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" data-kpi={rotulo}>
      <span className={`rounded-xl p-2.5 ${destaque ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-[#1A35E6]"}`}><Icone className="h-5 w-5" /></span>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{rotulo}</p>
        <p className="text-2xl font-black tabular-nums text-slate-800">{valor}</p>
      </div>
    </div>
  );
}

/**
 * Controle de projetos: para quem cada folha foi liberada. O "Liberado para" só aceita quem está ativo no TRC da obra
 * (tela Treinamentos) e as reentregas aparecem como "2ª entrega", "3ª entrega"…
 */
export default function Projetos() {
  const { usuario } = useAuth();
  const { idObra, obra } = useObra();
  const podeEditar = podeAcessar(usuario?.permissoes, "PROJETOS", "ESCRITA");
  const [aba, setAba] = useState<"entregas" | "dashboard">("entregas");
  const [entregas, setEntregas] = useState<EntregaProjeto[]>([]);
  const [pessoas, setPessoas] = useState<PessoaTrc[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [nova, setNova] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [f, setF] = useState<FiltrosEntrega>(FILTROS_VAZIOS);
  const filtro = <K extends keyof FiltrosEntrega>(k: K, v: FiltrosEntrega[K]) => setF(a => ({ ...a, [k]: v }));

  const carregar = useCallback(async () => {
    if (idObra == null) return;
    setErro(null);
    try {
      const [e, p] = await Promise.all([servico.entregas(), servico.pessoas()]);
      setEntregas(e);
      setPessoas(p);
    } catch (x) {
      setErro(mensagem(x));
    } finally {
      setCarregando(false);
    }
  }, [idObra]);
  useEffect(() => { setCarregando(true); void carregar(); }, [carregar]);

  const visiveis = useMemo(() => filtrar(entregas, f), [entregas, f]);
  const r = resumo(visiveis);
  const excluir = async (e: EntregaProjeto) => {
    if (!window.confirm(`Excluir a entrega da folha ${e.cdFolha} para ${e.nmLiberadoPara}?`)) return;
    try { await servico.excluir(e.id); await carregar(); } catch (x) { setErro(mensagem(x)); }
  };
  const seletor = (k: "projeto" | "disciplina" | "pessoa", rotulo: string, valores: string[]) => (
    <select aria-label={rotulo} value={f[k]} onChange={e => filtro(k, e.target.value)} className={classeInput}>
      <option value="">{rotulo}: todos</option>
      {valores.map(v => <option key={v} value={v}>{v}</option>)}
    </select>
  );

  return (
    <div className="mx-auto max-w-7xl">
      <CabecalhoPagina icone={FolderKanban} titulo="Controle de projetos"
        subtitulo={`Para quem cada folha foi liberada${obra ? ` na ${obra.nmObra}` : ""}, com as reentregas em destaque`}
        acoes={podeEditar && <button type="button" className={botaoPrimario} onClick={() => setNova(true)}><Plus className="h-4 w-4" />Nova entrega</button>} />

      <nav className="mb-4 flex gap-2" aria-label="Visões" data-tutorial="projetos-abas">
        {(["entregas", "dashboard"] as const).map(a => (
          <button key={a} type="button" onClick={() => setAba(a)} aria-current={aba === a ? "page" : undefined}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${aba === a ? "bg-[#1A35E6] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            {a === "entregas" ? "Entregas" : "Dashboard"}
          </button>
        ))}
      </nav>

      {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {aviso && (
        <p role="status" className="mb-4 flex items-center justify-between gap-2 rounded-xl bg-teal-50 px-3 py-2 text-sm font-bold text-teal-700">
          {aviso}<button type="button" aria-label="Fechar aviso" onClick={() => setAviso(null)}><X className="h-4 w-4" /></button>
        </p>
      )}
      {!carregando && !pessoas.length && (
        <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Nenhum nome ativo no TRC desta obra. Importe a planilha na tela Treinamentos para liberar folhas.
        </p>
      )}

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input value={f.busca} onChange={e => filtro("busca", e.target.value)} placeholder="Buscar projeto, folha ou pessoa" aria-label="Buscar entrega" className={`${classeInput} pl-9`} />
        </div>
        {seletor("projeto", "Projeto", opcoes(entregas, "nmProjeto"))}
        {seletor("disciplina", "Disciplina", opcoes(entregas, "nmDisciplina"))}
        {seletor("pessoa", "Pessoa", opcoes(entregas, "nmLiberadoPara"))}
      </div>

      {carregando ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
      ) : aba === "dashboard" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Indicador icone={FolderKanban} rotulo="Projetos entregues" valor={r.projetos} />
            <Indicador icone={FileStack} rotulo="Folhas" valor={r.folhas} />
            <Indicador icone={Layers} rotulo="Entregas" valor={r.entregas} />
            <Indicador icone={Repeat} rotulo="Reentregas" valor={r.reentregas} destaque={r.reentregas > 0} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Painel titulo="Entregas por pessoa"><Barras dados={contarPor(visiveis, "nmLiberadoPara")} cor="#1A35E6" /></Painel>
            <Painel titulo="Entregas por equipe (função)"><Barras dados={contarPor(visiveis, "nmFuncao")} cor="#0F766E" /></Painel>
            <Painel titulo="Entregas por disciplina"><Barras dados={contarPor(visiveis, "nmDisciplina")} cor="#64748B" /></Painel>
          </div>
          <Painel titulo="Folhas com mais reentregas">
            {(() => {
              const folhas = folhasComReentrega(visiveis);
              return folhas.length === 0 ? <p className="py-4 text-center text-sm text-slate-400">Nenhuma reentrega com os filtros atuais.</p> : (
                <ul className="divide-y divide-slate-100" data-folhas-reentrega>
                  {folhas.slice(0, 10).map(x => (
                    <li key={`${x.projeto}|${x.folha}`} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                      <span><b className="text-slate-800">{x.folha}</b> <span className="text-slate-500">· {x.projeto} · {x.disciplina}</span></span>
                      <span className="flex items-center gap-2 text-xs text-slate-500">{x.reentregas} reentrega{x.reentregas > 1 ? "s" : ""}<SeloEntrega n={x.maior} /></span>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </Painel>
        </div>
      ) : (
        <Painel titulo="Histórico de entregas" acoes={
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={f.soReentregas} onChange={e => filtro("soReentregas", e.target.checked)} className="h-4 w-4 rounded" />Só reentregas
          </label>
        }>
          {visiveis.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              {entregas.length ? "Nada com esses filtros." : podeEditar ? "Nenhuma entrega ainda. Use \"Nova entrega\" para registrar a primeira folha liberada." : "Nenhuma entrega ainda."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-slate-500"><tr className="border-b border-slate-200">
                  <th className="py-2 pr-2">Data</th><th className="px-2">Projeto</th><th className="px-2">Disciplina</th><th className="px-2">Folha</th>
                  <th className="px-2">Liberado para</th><th className="px-2">Quem liberou</th><th className="px-2" />{podeEditar && <th className="w-8" />}
                </tr></thead>
                <tbody>
                  {visiveis.map(e => (
                    <tr key={e.id} data-entrega={`${e.cdFolha}|${e.nmLiberadoPara}`} className={`border-b border-slate-100 ${e.nrEntrega > 1 ? "bg-amber-50/40" : ""}`}>
                      <td className="whitespace-nowrap py-2 pr-2 tabular-nums text-slate-500">{dataHoraBr(e.dhEntrega)}</td>
                      <td className="px-2 text-slate-700">{e.nmProjeto}</td>
                      <td className="px-2 text-slate-500">{e.nmDisciplina}</td>
                      <td className="px-2 font-bold text-slate-800">{e.cdFolha}{e.txObservacao && <span className="block text-xs font-normal text-slate-400">{e.txObservacao}</span>}</td>
                      <td className="px-2"><span className="font-semibold text-slate-800">{e.nmLiberadoPara}</span>{e.nmFuncao && <span className="block text-xs text-slate-500">{e.nmFuncao}</span>}</td>
                      <td className="px-2 text-slate-500">{e.nmUsuario ?? "—"}</td>
                      <td className="px-2"><SeloEntrega n={e.nrEntrega} /></td>
                      {podeEditar && (
                        <td><button type="button" aria-label={`Excluir entrega da folha ${e.cdFolha} para ${e.nmLiberadoPara}`} onClick={() => void excluir(e)} className="rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Painel>
      )}

      {nova && (
        <NovaEntregaModal pessoas={pessoas} entregas={entregas} onFechar={() => setNova(false)}
          onSalva={e => { setNova(false); setAviso(`Folha ${e.cdFolha} liberada para ${e.nmLiberadoPara} (${ordinal(e.nrEntrega)}).`); void carregar(); }} />
      )}
    </div>
  );
}
