import { Suspense, lazy, useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Book, CalendarClock, FileText, LayoutGrid, Link2, List, Loader2, NotebookPen, Pencil, Plus, Sheet, Trash2, type LucideIcon } from "lucide-react";

import EditorCaderno from "@/react-app/components/bloco/EditorCaderno";
import EditorDocumentoAvulso from "@/react-app/components/bloco/EditorDocumentoAvulso";
import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { academicoService as servico, type Avaliacao, type Curso, type Materia } from "@/react-app/services/AcademicoService";
import { arquivosBlocoService, blocoNotasService, type ArquivoBloco, type Caderno } from "@/react-app/services/BlocoNotasService";
import {
  lerGrade, materiaisDaMateria, nomeDoSemestre, porSemestre, ROTULO_TIPO, rotuloPrazo, separarAvaliacoes,
  type TipoAvaliacao, type TipoMaterial,
} from "@/react-app/utils/academico";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import { podeAcessar } from "@/react-app/utils/sessao";

const EditorPlanilha = lazy(() => import("@/react-app/components/bloco/planilha/EditorPlanilha"));

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);
const dataBr = (iso: string) => iso.split("-").reverse().join("/");
const ICONE: Record<TipoMaterial, LucideIcon> = { CADERNO: NotebookPen, PLANILHA: Sheet, DOCUMENTO: FileText };
const NOME_MATERIAL: Record<TipoMaterial, string> = { CADERNO: "Caderno", PLANILHA: "Planilha", DOCUMENTO: "Documento" };
const COR_TIPO: Record<TipoAvaliacao, string> = { PROVA: "bg-red-50 text-red-700", ENTREGA: "bg-amber-50 text-amber-700", TRABALHO: "bg-violet-50 text-violet-700" };
const botaoPrimario = "inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50";
const botaoSecundario = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

type Aberto = { tipo: TipoMaterial; id: number } | null;

/**
 * Acadêmico (FUNC-17, Gestão individual): organizador de cursos. Cada curso tem a ementa e as matérias por semestre;
 * cada matéria tem o próprio material, que são os cadernos, planilhas e documentos do Bloco de notas com a etiqueta
 * dela (abrem aqui mesmo, nos editores do Bloco), e as provas e entregas, que viram itens do Cronograma semanal.
 */
export default function AcademicoPage() {
  const { usuario } = useAuth();
  const podeEditar = podeAcessar(usuario?.permissoes, "ACADEMICO", "ESCRITA");
  const comBloco = podeAcessar(usuario?.permissoes, "BLOCO_NOTAS", "ESCRITA");
  const hoje = hojeSaoPaulo();

  const [cursos, setCursos] = useState<Curso[] | null>(null);
  const [curso, setCurso] = useState<Curso | null>(null);
  const [materia, setMateria] = useState<Materia | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [cadernos, setCadernos] = useState<Caderno[]>([]);
  const [arquivos, setArquivos] = useState<ArquivoBloco[]>([]);
  const [aberto, setAberto] = useState<Aberto>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [modal, setModal] = useState<
    | { tipo: "curso"; curso: Curso | null }
    | { tipo: "materia"; materia: Materia | null }
    | { tipo: "avaliacao"; avaliacao: Avaliacao | null; idMateria?: number }
    | { tipo: "material"; idMateria: number }
    | { tipo: "ligar"; idMateria: number }
    | null
  >(null);

  const carregarCursos = useCallback(async () => {
    setErro(null);
    try { setCursos(await servico.cursos()); } catch (e) { setErro(mensagem(e, "Não foi possível carregar os cursos.")); }
  }, []);
  useEffect(() => { void carregarCursos(); }, [carregarCursos]);

  const carregarBloco = useCallback(async () => {
    if (!podeAcessar(usuario?.permissoes, "BLOCO_NOTAS")) return;
    try {
      const [c, a] = await Promise.all([blocoNotasService.cadernos(), arquivosBlocoService.listar()]);
      setCadernos(c);
      setArquivos(a);
    } catch { /* sem o Bloco a matéria mostra só as provas */ }
  }, [usuario?.permissoes]);

  const abrirCurso = useCallback(async (id: number) => {
    setErro(null);
    try {
      const [c, av] = await Promise.all([servico.curso(id), servico.avaliacoes(id)]);
      setCurso(c);
      setAvaliacoes(av);
      setMateria(m => (m ? c.materias?.find(x => x.id === m.id) ?? null : null));
      void carregarBloco();
    } catch (e) { setErro(mensagem(e, "Não foi possível abrir o curso.")); }
  }, [carregarBloco]);

  const recarregar = async (texto?: string) => {
    if (texto) setAviso(texto);
    if (curso) await abrirCurso(curso.id);
    await carregarCursos();
  };

  const excluirCurso = async (c: Curso) => {
    if (!window.confirm(`Excluir o curso ${c.nmCurso}? As matérias e as provas saem (e do cronograma também); os cadernos continuam no Bloco de notas.`)) return;
    try { await servico.excluirCurso(c.id); setCurso(null); setMateria(null); await recarregar("Curso excluído."); } catch (e) { setErro(mensagem(e, "Não foi possível excluir.")); }
  };

  const excluirMateria = async (m: Materia) => {
    if (!window.confirm(`Excluir a matéria ${m.nmMateria}? As provas dela saem do cronograma; os cadernos continuam no Bloco de notas.`)) return;
    try { await servico.excluirMateria(m.id); setMateria(null); await recarregar("Matéria excluída."); } catch (e) { setErro(mensagem(e, "Não foi possível excluir.")); }
  };

  const excluirAvaliacao = async (a: Avaliacao) => {
    if (!window.confirm(`Excluir ${ROTULO_TIPO[a.cdTipo].toLowerCase()} ${a.nmTitulo}? O item sai do cronograma também.`)) return;
    try { await servico.excluirAvaliacao(a.id); await recarregar("Excluída."); } catch (e) { setErro(mensagem(e, "Não foi possível excluir.")); }
  };

  const desligar = async (tipo: TipoMaterial, id: number) => {
    try { await servico.ligarMaterial(tipo, id, null); await carregarBloco(); await recarregar("Tirado da matéria (continua no Bloco de notas)."); } catch (e) { setErro(mensagem(e, "Não foi possível tirar.")); }
  };

  const voltarDoEditor = () => { setAberto(null); void carregarBloco(); };

  // Editores do Bloco de notas, sem sair da tela.
  if (aberto?.tipo === "CADERNO") return <EditorCaderno key={aberto.id} id={aberto.id} onVoltar={voltarDoEditor} onAlterado={() => undefined} />;
  if (aberto?.tipo === "PLANILHA") {
    return <Suspense fallback={<div className="flex justify-center p-10"><Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-label="Carregando" /></div>}><EditorPlanilha key={aberto.id} id={aberto.id} onVoltar={voltarDoEditor} /></Suspense>;
  }
  if (aberto?.tipo === "DOCUMENTO") return <EditorDocumentoAvulso key={aberto.id} id={aberto.id} onVoltar={voltarDoEditor} />;

  const faixaErro = erro && (
    <div role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}
      <button type="button" onClick={() => { setErro(null); void (curso ? abrirCurso(curso.id) : carregarCursos()); }} className="ml-2 font-bold underline">Tentar de novo</button>
    </div>
  );
  const faixaAviso = aviso && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">{aviso}</p>;

  const janela = modal && (
    modal.tipo === "curso" ? (
      <ModalCurso curso={modal.curso} comBloco={comBloco} onFechar={() => setModal(null)}
        onSalvo={async c => { setModal(null); if (modal.curso) await recarregar("Curso salvo."); else { await carregarCursos(); setAviso("Curso criado."); await abrirCurso(c.id); } }} />
    ) : modal.tipo === "materia" && curso ? (
      <ModalMateria idCurso={curso.id} materia={modal.materia} onFechar={() => setModal(null)} onSalvo={async () => { setModal(null); await recarregar("Matéria salva."); }} />
    ) : modal.tipo === "avaliacao" && curso ? (
      <ModalAvaliacao materias={curso.materias ?? []} avaliacao={modal.avaliacao} idMateria={modal.idMateria} onFechar={() => setModal(null)}
        onSalvo={async () => { setModal(null); await recarregar("Salvo. O item está no Cronograma semanal."); }} />
    ) : modal.tipo === "material" ? (
      <ModalMaterial idMateria={modal.idMateria} onFechar={() => setModal(null)}
        onCriado={async (tipo, id) => { setModal(null); await recarregar(); setAberto({ tipo, id }); }} />
    ) : modal.tipo === "ligar" ? (
      <ModalLigar idMateria={modal.idMateria} cadernos={cadernos} arquivos={arquivos} onFechar={() => setModal(null)}
        onLigado={async () => { setModal(null); await carregarBloco(); await recarregar("Ligado à matéria."); }} />
    ) : null
  );

  // ---------- Matéria ----------
  if (curso && materia) {
    const materiais = materiaisDaMateria(cadernos, arquivos, materia.id);
    const daMateria = avaliacoes.filter(a => a.idMateria === materia.id);
    return (
      <div>
        <button type="button" onClick={() => setMateria(null)} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800"><ArrowLeft className="h-4 w-4" />{curso.nmCurso}</button>
        <CabecalhoPagina icone={Book} titulo={materia.nmMateria}
          subtitulo={[materia.nmProfessor && `Prof. ${materia.nmProfessor}`, materia.nrSemestre && nomeDoSemestre(materia.nrSemestre)].filter(Boolean).join(" · ") || curso.nmCurso}
          acoes={podeEditar ? (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setModal({ tipo: "materia", materia })} className={botaoSecundario}><Pencil className="h-4 w-4" />Editar</button>
              <button type="button" onClick={() => void excluirMateria(materia)} aria-label={`Excluir matéria ${materia.nmMateria}`} className={`${botaoSecundario} text-red-600`}><Trash2 className="h-4 w-4" /></button>
            </div>
          ) : undefined} />
        {faixaErro}{faixaAviso}

        <section aria-label="Material da matéria" className="mb-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="mr-auto text-[11px] font-extrabold uppercase tracking-widest text-slate-400">Material</h2>
            {podeEditar && comBloco && (
              <>
                <button type="button" onClick={() => setModal({ tipo: "ligar", idMateria: materia.id })} className={botaoSecundario}><Link2 className="h-4 w-4" />Do Bloco de notas</button>
                <button type="button" onClick={() => setModal({ tipo: "material", idMateria: materia.id })} className={botaoPrimario}><Plus className="h-4 w-4" />Novo</button>
              </>
            )}
          </div>
          {!podeAcessar(usuario?.permissoes, "BLOCO_NOTAS") ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">O material das matérias fica no Bloco de notas. Peça o acesso ao Bloco de notas para ver e criar cadernos aqui.</p>
          ) : materiais.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Nenhum caderno, planilha ou documento nesta matéria ainda.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Material">
              {materiais.map(m => {
                const Icone = ICONE[m.tipo];
                return (
                  <li key={`${m.tipo}-${m.id}`} className="group relative">
                    <button type="button" onClick={() => setAberto({ tipo: m.tipo, id: m.id })} aria-label={`Abrir ${NOME_MATERIAL[m.tipo].toLowerCase()} ${m.titulo}`}
                      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: m.cor }}><Icone className="h-5 w-5" /></span>
                      <span className="min-w-0"><span className="line-clamp-2 text-sm font-bold text-slate-800">{m.titulo}</span><span className="text-[11px] text-slate-500">{NOME_MATERIAL[m.tipo]}</span></span>
                    </button>
                    {podeEditar && (
                      <button type="button" onClick={() => void desligar(m.tipo, m.id)} aria-label={`Tirar ${m.titulo} da matéria`} title="Tirar da matéria (fica no Bloco de notas)"
                        className="absolute right-2 top-2 rounded-lg bg-white/90 p-1 text-slate-400 opacity-100 shadow hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <ListaAvaliacoes titulo="Provas e entregas" lista={daMateria} hoje={hoje} podeEditar={podeEditar}
          onNova={() => setModal({ tipo: "avaliacao", avaliacao: null, idMateria: materia.id })}
          onEditar={a => setModal({ tipo: "avaliacao", avaliacao: a })} onExcluir={a => void excluirAvaliacao(a)} />
        {janela}
      </div>
    );
  }

  // ---------- Curso ----------
  if (curso) {
    return (
      <TelaCurso curso={curso} avaliacoes={avaliacoes} hoje={hoje} podeEditar={podeEditar} faixas={<>{faixaErro}{faixaAviso}</>}
        onVoltar={() => { setCurso(null); setAviso(null); void carregarCursos(); }}
        onEditar={() => setModal({ tipo: "curso", curso })} onExcluir={() => void excluirCurso(curso)}
        onNovaMateria={() => setModal({ tipo: "materia", materia: null })} onAbrirMateria={m => { setAviso(null); setMateria(m); }}
        onNovaAvaliacao={() => setModal({ tipo: "avaliacao", avaliacao: null })}
        onEditarAvaliacao={a => setModal({ tipo: "avaliacao", avaliacao: a })} onExcluirAvaliacao={a => void excluirAvaliacao(a)}>
        {janela}
      </TelaCurso>
    );
  }

  // ---------- Cursos ----------
  return (
    <div>
      <CabecalhoPagina icone={Book} titulo="Desenvolvimento acadêmico" subtitulo="Seus cursos, matérias, cadernos e provas"
        acoes={podeEditar ? <button type="button" onClick={() => setModal({ tipo: "curso", curso: null })} className={botaoPrimario}><Plus className="h-4 w-4" />Novo curso</button> : undefined} />
      {faixaErro}{faixaAviso}
      {!cursos ? (
        !erro && <div className="flex justify-center p-10"><Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-label="Carregando" /></div>
      ) : cursos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          Nenhum curso ainda. {podeEditar && "Cadastre o curso com a lista de matérias: cada uma ganha o próprio caderno no Bloco de notas."}
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Cursos">
          {cursos.map(c => (
            <li key={c.id}>
              <button type="button" onClick={() => { setAviso(null); void abrirCurso(c.id); }} aria-label={`Abrir curso ${c.nmCurso}`}
                className="flex w-full flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="text-base font-bold text-slate-900">{c.nmCurso}</span>
                <span className="text-xs text-slate-500">{[c.nmInstituicao, c.txPeriodo].filter(Boolean).join(" · ") || "—"}</span>
                <span className="mt-1 text-xs font-semibold text-blue-700">{c.qtMaterias} matéria{c.qtMaterias === 1 ? "" : "s"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {janela}
    </div>
  );
}

function TelaCurso({ curso, avaliacoes, hoje, podeEditar, faixas, children, onVoltar, onEditar, onExcluir, onNovaMateria, onAbrirMateria, onNovaAvaliacao, onEditarAvaliacao, onExcluirAvaliacao }: {
  curso: Curso; avaliacoes: Avaliacao[]; hoje: string; podeEditar: boolean; faixas: ReactNode; children: ReactNode;
  onVoltar: () => void; onEditar: () => void; onExcluir: () => void; onNovaMateria: () => void; onAbrirMateria: (m: Materia) => void;
  onNovaAvaliacao: () => void; onEditarAvaliacao: (a: Avaliacao) => void; onExcluirAvaliacao: (a: Avaliacao) => void;
}) {
  const [vista, setVista] = useState<"cards" | "lista">(() => { try { return localStorage.getItem("@NordTool:academico:vista") === "lista" ? "lista" : "cards"; } catch { return "cards"; } });
  const [ementaAberta, setEmentaAberta] = useState(false);
  const grupos = useMemo(() => porSemestre(curso.materias ?? []), [curso.materias]);
  const trocarVista = (v: "cards" | "lista") => { setVista(v); try { localStorage.setItem("@NordTool:academico:vista", v); } catch { /* sem armazenamento */ } };

  return (
    <div>
      <button type="button" onClick={onVoltar} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800"><ArrowLeft className="h-4 w-4" />Cursos</button>
      <CabecalhoPagina icone={Book} titulo={curso.nmCurso} subtitulo={[curso.nmInstituicao, curso.txPeriodo].filter(Boolean).join(" · ") || "Curso"}
        acoes={podeEditar ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onEditar} className={botaoSecundario}><Pencil className="h-4 w-4" />Editar curso</button>
            <button type="button" onClick={onExcluir} aria-label={`Excluir curso ${curso.nmCurso}`} className={`${botaoSecundario} text-red-600`}><Trash2 className="h-4 w-4" /></button>
          </div>
        ) : undefined} />
      {faixas}

      {curso.txEmenta && (
        <section aria-label="Ementa" className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-1 text-[11px] font-extrabold uppercase tracking-widest text-slate-400">Ementa</h2>
          <p className={`whitespace-pre-line text-sm text-slate-700 ${ementaAberta ? "" : "line-clamp-4"}`}>{curso.txEmenta}</p>
          {curso.txEmenta.length > 280 && <button type="button" onClick={() => setEmentaAberta(a => !a)} className="mt-1 text-xs font-bold text-blue-700">{ementaAberta ? "Mostrar menos" : "Ver tudo"}</button>}
        </section>
      )}

      <section aria-label="Matérias" className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-[11px] font-extrabold uppercase tracking-widest text-slate-400">Matérias</h2>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="radiogroup" aria-label="Visualização">
            <button type="button" role="radio" aria-checked={vista === "cards"} aria-label="Cards" title="Cards" onClick={() => trocarVista("cards")}
              className={`rounded-lg p-1.5 ${vista === "cards" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}><LayoutGrid className="h-4 w-4" /></button>
            <button type="button" role="radio" aria-checked={vista === "lista"} aria-label="Lista" title="Lista" onClick={() => trocarVista("lista")}
              className={`rounded-lg p-1.5 ${vista === "lista" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}><List className="h-4 w-4" /></button>
          </div>
          {podeEditar && <button type="button" onClick={onNovaMateria} className={botaoSecundario}><Plus className="h-4 w-4" />Matéria</button>}
        </div>
        {grupos.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Nenhuma matéria ainda.</p>
        ) : grupos.map(g => (
          <div key={g.semestre ?? "sem"} className="mb-4" data-semestre={g.semestre ?? ""}>
            <h3 className="mb-2 text-sm font-bold text-slate-700">{nomeDoSemestre(g.semestre)}</h3>
            {vista === "cards" ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label={nomeDoSemestre(g.semestre)}>
                {g.materias.map(m => (
                  <li key={m.id}>
                    <button type="button" onClick={() => onAbrirMateria(m)} aria-label={`Abrir matéria ${m.nmMateria}`}
                      className="flex h-full w-full flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                      <span className="line-clamp-2 text-sm font-bold text-slate-900">{m.nmMateria}</span>
                      {m.nmProfessor && <span className="text-xs text-slate-500">{m.nmProfessor}</span>}
                      <span className="mt-auto pt-1 text-[11px] font-semibold text-blue-700">{m.qtItens} {m.qtItens === 1 ? "item" : "itens"} no Bloco</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white" aria-label={nomeDoSemestre(g.semestre)}>
                {g.materias.map(m => (
                  <li key={m.id}>
                    <button type="button" onClick={() => onAbrirMateria(m)} aria-label={`Abrir matéria ${m.nmMateria}`} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50">
                      <span className="flex-1 text-sm font-semibold text-slate-800">{m.nmMateria}</span>
                      <span className="hidden text-xs text-slate-500 sm:block">{m.nmProfessor ?? ""}</span>
                      <span className="text-[11px] font-semibold text-blue-700">{m.qtItens}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      <ListaAvaliacoes titulo="Provas e entregas do curso" lista={avaliacoes} hoje={hoje} podeEditar={podeEditar && (curso.materias?.length ?? 0) > 0} mostrarMateria
        onNova={onNovaAvaliacao} onEditar={onEditarAvaliacao} onExcluir={onExcluirAvaliacao} />
      {children}
    </div>
  );
}

function ListaAvaliacoes({ titulo, lista, hoje, podeEditar, mostrarMateria, onNova, onEditar, onExcluir }: {
  titulo: string; lista: Avaliacao[]; hoje: string; podeEditar: boolean; mostrarMateria?: boolean;
  onNova: () => void; onEditar: (a: Avaliacao) => void; onExcluir: (a: Avaliacao) => void;
}) {
  const { proximas, passadas } = separarAvaliacoes(lista, hoje);
  const [verPassadas, setVerPassadas] = useState(false);
  const linha = (a: Avaliacao, passada: boolean) => (
    <li key={a.id} className={`flex flex-wrap items-center gap-2 px-4 py-2.5 ${passada ? "opacity-60" : ""}`} data-avaliacao={a.id}>
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${COR_TIPO[a.cdTipo]}`}>{ROTULO_TIPO[a.cdTipo]}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-800">{a.nmTitulo}{mostrarMateria && <span className="font-normal text-slate-500"> · {a.nmMateria}</span>}</span>
        <span className="text-xs text-slate-500">{dataBr(a.dtAvaliacao)}{a.nmHorario ? ` às ${a.nmHorario}` : ""} · {a.nmStatusCronograma === "finalizada" ? "feita" : rotuloPrazo(a.dtAvaliacao, hoje)}{a.idCronogramaSemanal ? "" : " · fora do cronograma"}</span>
      </span>
      {podeEditar && (
        <span className="flex gap-1">
          <button type="button" onClick={() => onEditar(a)} aria-label={`Editar ${a.nmTitulo}`} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
          <button type="button" onClick={() => onExcluir(a)} aria-label={`Excluir ${a.nmTitulo}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
        </span>
      )}
    </li>
  );
  return (
    <section aria-label="Provas e entregas">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-slate-400"><CalendarClock className="h-3.5 w-3.5" />{titulo}</h2>
        {podeEditar && <button type="button" onClick={onNova} className={botaoSecundario}><Plus className="h-4 w-4" />Prova ou entrega</button>}
      </div>
      {proximas.length === 0 && passadas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">Nada marcado. Cada prova ou entrega vira um item no Cronograma semanal.</p>
      ) : (
        <>
          {proximas.length > 0 && <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white" aria-label="Próximas">{proximas.map(a => linha(a, false))}</ul>}
          {passadas.length > 0 && (
            <div className="mt-2">
              <button type="button" onClick={() => setVerPassadas(v => !v)} className="text-xs font-bold text-slate-500 hover:text-slate-800">{verPassadas ? "Esconder" : "Ver"} as já feitas ({passadas.length})</button>
              {verPassadas && <ul className="mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white" aria-label="Já feitas">{passadas.map(a => linha(a, true))}</ul>}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Rodape({ salvando, rotulo, onFechar }: { salvando: boolean; rotulo: string; onFechar: () => void }) {
  return (
    <div className="mt-4 flex justify-end gap-2">
      <button type="button" onClick={onFechar} className={botaoSecundario}>Cancelar</button>
      <button type="submit" disabled={salvando} className={botaoPrimario}>{salvando && <Loader2 className="h-4 w-4 animate-spin" />}{rotulo}</button>
    </div>
  );
}

function ModalCurso({ curso, comBloco, onFechar, onSalvo }: { curso: Curso | null; comBloco: boolean; onFechar: () => void; onSalvo: (c: Curso) => void | Promise<void> }) {
  const [nome, setNome] = useState(curso?.nmCurso ?? "");
  const [instituicao, setInstituicao] = useState(curso?.nmInstituicao ?? "");
  const [periodo, setPeriodo] = useState(curso?.txPeriodo ?? "");
  const [ementa, setEmenta] = useState(curso?.txEmenta ?? "");
  const [grade, setGrade] = useState("");
  const [cadernos, setCadernos] = useState(comBloco);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const materias = useMemo(() => lerGrade(grade), [grade]);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) { setErro("Dê um nome ao curso."); return; }
    setSalvando(true);
    setErro(null);
    try {
      const dados = { nmCurso: nome.trim(), nmInstituicao: instituicao, txPeriodo: periodo, txEmenta: ementa };
      const salvo = curso ? await servico.alterarCurso(curso.id, dados) : await servico.criarCurso({ ...dados, materias, criarCadernos: cadernos && materias.length > 0 });
      await onSalvo(salvo);
    } catch (e2) { setErro(mensagem(e2, "Não foi possível salvar o curso.")); setSalvando(false); }
  };

  return (
    <ModalBase titulo={curso ? "Editar curso" : "Novo curso"} onFechar={onFechar} largura="max-w-2xl">
      <form onSubmit={e => void salvar(e)} className="space-y-3">
        <Campo rotulo="Curso"><input aria-label="Nome do curso" value={nome} onChange={e => setNome(e.target.value)} maxLength={120} placeholder="Ex.: Psicologia" className={classeInput} autoFocus /></Campo>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Instituição"><input aria-label="Instituição" value={instituicao} onChange={e => setInstituicao(e.target.value)} maxLength={120} className={classeInput} /></Campo>
          <Campo rotulo="Período"><input aria-label="Período" value={periodo} onChange={e => setPeriodo(e.target.value)} maxLength={60} placeholder="Ex.: 2026–2030, noturno" className={classeInput} /></Campo>
        </div>
        <Campo rotulo="Ementa"><textarea aria-label="Ementa" value={ementa} onChange={e => setEmenta(e.target.value)} maxLength={20000} rows={4} className={classeInput} /></Campo>
        {!curso && (
          <>
            <Campo rotulo="Matérias" dica='Uma por linha. Uma linha "1º semestre" vale para as de baixo; professor e semestre podem vir depois de " - ".'>
              <textarea aria-label="Matérias" value={grade} onChange={e => setGrade(e.target.value)} rows={7} className={`${classeInput} font-mono text-xs`}
                placeholder={"1º semestre\nCálculo I - Prof. Ana\nFísica I\n2º semestre\nCálculo II"} />
            </Campo>
            {materias.length > 0 && (
              <p className="text-xs text-slate-600" data-previa-grade>
                {materias.length} matéria{materias.length === 1 ? "" : "s"}: {porSemestre(materias.map((m, i) => ({ ...m, nrOrdem: i }))).map(g => `${nomeDoSemestre(g.semestre)} (${g.materias.length})`).join(", ")}
              </p>
            )}
            {comBloco && (
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={cadernos} onChange={e => setCadernos(e.target.checked)} className="h-4 w-4 rounded" />
                Criar um caderno no Bloco de notas para cada matéria
              </label>
            )}
          </>
        )}
        {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}
        <Rodape salvando={salvando} rotulo={curso ? "Salvar" : "Criar curso"} onFechar={onFechar} />
      </form>
    </ModalBase>
  );
}

function ModalMateria({ idCurso, materia, onFechar, onSalvo }: { idCurso: number; materia: Materia | null; onFechar: () => void; onSalvo: () => void | Promise<void> }) {
  const [nome, setNome] = useState(materia?.nmMateria ?? "");
  const [professor, setProfessor] = useState(materia?.nmProfessor ?? "");
  const [semestre, setSemestre] = useState(materia?.nrSemestre ? String(materia.nrSemestre) : "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) { setErro("Dê um nome à matéria."); return; }
    const n = semestre ? Number(semestre) : null;
    if (n != null && (!Number.isInteger(n) || n < 1 || n > 20)) { setErro("O semestre vai de 1 a 20."); return; }
    setSalvando(true);
    setErro(null);
    try {
      const dados = { nmMateria: nome.trim(), nmProfessor: professor, nrSemestre: n };
      if (materia) await servico.alterarMateria(materia.id, dados); else await servico.criarMateria(idCurso, dados);
      await onSalvo();
    } catch (e2) { setErro(mensagem(e2, "Não foi possível salvar a matéria.")); setSalvando(false); }
  };

  return (
    <ModalBase titulo={materia ? "Editar matéria" : "Nova matéria"} onFechar={onFechar}>
      <form onSubmit={e => void salvar(e)} className="space-y-3">
        <Campo rotulo="Matéria"><input aria-label="Nome da matéria" value={nome} onChange={e => setNome(e.target.value)} maxLength={120} className={classeInput} autoFocus /></Campo>
        <Campo rotulo="Professor"><input aria-label="Professor" value={professor} onChange={e => setProfessor(e.target.value)} maxLength={120} className={classeInput} /></Campo>
        <Campo rotulo="Semestre"><input aria-label="Semestre" type="number" min={1} max={20} value={semestre} onChange={e => setSemestre(e.target.value)} className={classeInput} /></Campo>
        {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}
        <Rodape salvando={salvando} rotulo="Salvar" onFechar={onFechar} />
      </form>
    </ModalBase>
  );
}

function ModalAvaliacao({ materias, avaliacao, idMateria, onFechar, onSalvo }: {
  materias: Materia[]; avaliacao: Avaliacao | null; idMateria?: number; onFechar: () => void; onSalvo: () => void | Promise<void>;
}) {
  const [materia, setMateria] = useState(String(avaliacao?.idMateria ?? idMateria ?? materias[0]?.id ?? ""));
  const [tipo, setTipo] = useState<TipoAvaliacao>(avaliacao?.cdTipo ?? "PROVA");
  const [titulo, setTitulo] = useState(avaliacao?.nmTitulo ?? "");
  const [data, setData] = useState(avaliacao?.dtAvaliacao ?? "");
  const [horario, setHorario] = useState(avaliacao?.nmHorario ?? "");
  const [observacao, setObservacao] = useState(avaliacao?.txObservacao ?? "");
  const [noCronograma, setNoCronograma] = useState(avaliacao ? avaliacao.idCronogramaSemanal != null : true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    if (!materia) { setErro("Escolha a matéria."); return; }
    if (!titulo.trim()) { setErro("Dê um título."); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { setErro("Informe a data."); return; }
    setSalvando(true);
    setErro(null);
    try {
      const dados = { idMateria: Number(materia), cdTipo: tipo, nmTitulo: titulo.trim(), dtAvaliacao: data, nmHorario: horario || null, txObservacao: observacao, inCronograma: noCronograma };
      if (avaliacao) await servico.alterarAvaliacao(avaliacao.id, dados); else await servico.criarAvaliacao(dados);
      await onSalvo();
    } catch (e2) { setErro(mensagem(e2, "Não foi possível salvar.")); setSalvando(false); }
  };

  return (
    <ModalBase titulo={avaliacao ? "Editar prova ou entrega" : "Nova prova ou entrega"} onFechar={onFechar}>
      <form onSubmit={e => void salvar(e)} className="space-y-3">
        <Campo rotulo="Matéria">
          <select aria-label="Matéria" value={materia} onChange={e => setMateria(e.target.value)} className={classeInput}>
            {materias.map(m => <option key={m.id} value={m.id}>{m.nmMateria}{m.nrSemestre ? ` (${m.nrSemestre}º)` : ""}</option>)}
          </select>
        </Campo>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="radiogroup" aria-label="Tipo">
          {(Object.keys(ROTULO_TIPO) as TipoAvaliacao[]).map(t => (
            <button key={t} type="button" role="radio" aria-checked={tipo === t} onClick={() => setTipo(t)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-bold ${tipo === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>{ROTULO_TIPO[t]}</button>
          ))}
        </div>
        <Campo rotulo="Título"><input aria-label="Título" value={titulo} onChange={e => setTitulo(e.target.value)} maxLength={120} placeholder="Ex.: P1, Relatório de laboratório" className={classeInput} /></Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo rotulo="Data"><input aria-label="Data" type="date" value={data} onChange={e => setData(e.target.value)} className={classeInput} /></Campo>
          <Campo rotulo="Horário"><input aria-label="Horário" type="time" value={horario} onChange={e => setHorario(e.target.value)} className={classeInput} /></Campo>
        </div>
        <Campo rotulo="Observação"><textarea aria-label="Observação" value={observacao} onChange={e => setObservacao(e.target.value)} maxLength={500} rows={2} className={classeInput} /></Campo>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={noCronograma} onChange={e => setNoCronograma(e.target.checked)} className="h-4 w-4 rounded" />
          Colocar no Cronograma semanal (mudar a data lá muda aqui)
        </label>
        {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}
        <Rodape salvando={salvando} rotulo="Salvar" onFechar={onFechar} />
      </form>
    </ModalBase>
  );
}

function ModalMaterial({ idMateria, onFechar, onCriado }: { idMateria: number; onFechar: () => void; onCriado: (tipo: TipoMaterial, id: number) => void | Promise<void> }) {
  const [tipo, setTipo] = useState<TipoMaterial>("CADERNO");
  const [titulo, setTitulo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const criar = async (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) { setErro("Dê um nome."); return; }
    setSalvando(true);
    setErro(null);
    try { const c = await servico.criarMaterial(idMateria, tipo, titulo.trim()); await onCriado(c.cdTipo, c.id); } catch (e2) { setErro(mensagem(e2, "Não foi possível criar.")); setSalvando(false); }
  };

  return (
    <ModalBase titulo="Novo material" onFechar={onFechar}>
      <form onSubmit={e => void criar(e)} className="space-y-3">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Tipo de material">
          {(Object.keys(NOME_MATERIAL) as TipoMaterial[]).map(t => {
            const Icone = ICONE[t];
            return (
              <button key={t} type="button" role="radio" aria-checked={tipo === t} onClick={() => setTipo(t)}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-bold ${tipo === t ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                <Icone className="h-5 w-5" />{NOME_MATERIAL[t]}
              </button>
            );
          })}
        </div>
        <Campo rotulo="Nome"><input aria-label="Nome do material" value={titulo} onChange={e => setTitulo(e.target.value)} maxLength={120} className={classeInput} autoFocus /></Campo>
        <p className="text-xs text-slate-500">Fica também no Bloco de notas, com a etiqueta da matéria.</p>
        {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}
        <Rodape salvando={salvando} rotulo="Criar e abrir" onFechar={onFechar} />
      </form>
    </ModalBase>
  );
}

function ModalLigar({ idMateria, cadernos, arquivos, onFechar, onLigado }: {
  idMateria: number; cadernos: Caderno[]; arquivos: ArquivoBloco[]; onFechar: () => void; onLigado: () => void | Promise<void>;
}) {
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const termo = busca.trim().toLowerCase();
  const itens = [
    ...cadernos.map(c => ({ tipo: "CADERNO" as TipoMaterial, id: c.id, titulo: c.nmTitulo, materia: c.idMateria === idMateria ? null : c.nmMateria, ja: c.idMateria === idMateria })),
    ...arquivos.map(a => ({ tipo: a.cdTipo as TipoMaterial, id: a.id, titulo: a.nmTitulo, materia: a.idMateria === idMateria ? null : a.nmMateria, ja: a.idMateria === idMateria })),
  ].filter(i => !i.ja && (!termo || i.titulo.toLowerCase().includes(termo)));

  const ligar = async (tipo: TipoMaterial, id: number) => {
    try { await servico.ligarMaterial(tipo, id, idMateria); await onLigado(); } catch (e) { setErro(mensagem(e, "Não foi possível ligar.")); }
  };

  return (
    <ModalBase titulo="Trazer do Bloco de notas" onFechar={onFechar} largura="max-w-lg">
      <input aria-label="Buscar no Bloco de notas" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar pelo nome" className={`${classeInput} mb-3`} autoFocus />
      {erro && <p role="alert" className="mb-2 text-sm text-red-600">{erro}</p>}
      {itens.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Nada para trazer.</p> : (
        <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200" aria-label="Itens do Bloco de notas">
          {itens.map(i => {
            const Icone = ICONE[i.tipo];
            return (
              <li key={`${i.tipo}-${i.id}`}>
                <button type="button" onClick={() => void ligar(i.tipo, i.id)} aria-label={`Trazer ${i.titulo}`} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50">
                  <Icone className="h-4 w-4 shrink-0 text-slate-500" />
                  <span className="flex-1 truncate">{i.titulo}</span>
                  {i.materia && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">{i.materia}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </ModalBase>
  );
}
