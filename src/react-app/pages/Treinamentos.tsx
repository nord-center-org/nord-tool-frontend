import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import * as XLSX from "xlsx";
import {
  AlertTriangle, Check, ClipboardCheck, Copy, FileSpreadsheet, GraduationCap, Loader2, Pencil, Plus, Search, Trash2, Upload, UserX, X,
} from "lucide-react";
import Campo, { classeInput } from "@/react-app/components/casamento/Campo";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { treinamentoService as servico } from "@/react-app/services/TreinamentoService";
import { podeAcessar } from "@/react-app/utils/sessao";
import {
  colunasFaltando, contarPorSituacao, dataBr, DESTINOS, FILTROS_VAZIOS, filtrar, hojeIso, indicadores, lerTabela, opcoes, pessoas, ROTULO_SITUACAO,
  situacao, sugerirDestinos, traduzir, validarModelo,
  type FiltrosTreinamento, type ModeloImportacao, type RegistroTreinamento, type ResultadoImportacao, type Situacao, type Tabela,
} from "@/react-app/utils/treinamentos";

type Aba = "checklist" | "importar" | "modelos";

const ESTILO_SITUACAO: Record<Situacao, string> = {
  treinado: "bg-teal-50 text-teal-700",
  pendente: "bg-amber-50 text-amber-700",
  vencido: "bg-red-50 text-red-700",
};

const botao = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50";
const botaoPrimario = `${botao} bg-[#1A35E6] text-white hover:bg-blue-700`;
const botaoSecundario = `${botao} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`;

const mensagem = (e: unknown) => (e instanceof Error ? e.message : "Não deu certo. Tente de novo.");

/** Lê a primeira aba de um Excel ou CSV como matriz de células. */
async function lerArquivo(arquivo: File): Promise<Tabela> {
  const livro = XLSX.read(await arquivo.arrayBuffer(), { type: "array", cellDates: true });
  const aba = livro.Sheets[livro.SheetNames[0]];
  if (!aba) return { cabecalho: [], linhas: [], linhaCabecalho: 1 };
  // Linhas em branco entram (e o backend as ignora) para a numeração dos avisos bater com o Excel.
  const inicio = aba["!ref"] ? XLSX.utils.decode_range(aba["!ref"]).s.r + 1 : 1;
  return lerTabela(XLSX.utils.sheet_to_json<unknown[]>(aba, { header: 1, defval: "", raw: true, blankrows: true }), inicio);
}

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

// ---------------------------------------------------------------- modelos

function ModeloModal({ inicial, onFechar, onSalvo }: { inicial: ModeloImportacao | null; onFechar: () => void; onSalvo: () => void }) {
  const [nome, setNome] = useState(inicial?.nmModelo ?? "");
  const [colunas, setColunas] = useState<string[]>(inicial?.colunas ?? []);
  const [destinos, setDestinos] = useState<Record<string, string>>(inicial?.destinos ?? {});
  const [digitadas, setDigitadas] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const usarColunas = (novas: string[]) => {
    const unicas = [...new Set(novas.map(c => c.trim()).filter(Boolean))];
    setColunas(unicas);
    // Mantém o que já foi escolhido e sugere o resto pelo nome da coluna.
    const sugestao = sugerirDestinos(unicas);
    setDestinos(atual => {
      const r: Record<string, string> = {};
      for (const c of unicas) r[c] = c in atual ? atual[c] : sugestao[c] ?? "";
      return r;
    });
  };

  const lerExemplo = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    setErro(null);
    try {
      const t = await lerArquivo(arquivo);
      if (!t.cabecalho.length) { setErro("Não achei o cabeçalho nesse arquivo."); return; }
      usarColunas(t.cabecalho);
      if (!nome.trim()) setNome(arquivo.name.replace(/\.[^.]+$/, ""));
    } catch {
      setErro("Não consegui ler o arquivo. Use Excel (.xlsx, .xls) ou CSV.");
    }
  };

  const salvar = async () => {
    const problema = validarModelo(nome, colunas, destinos);
    if (problema) { setErro(problema); return; }
    setSalvando(true);
    setErro(null);
    try {
      const f = { nmModelo: nome.trim(), colunas, destinos: Object.fromEntries(colunas.map(c => [c, destinos[c] ?? ""])) };
      if (inicial) await servico.alterarModelo(inicial.id, f);
      else await servico.criarModelo(f);
      onSalvo();
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setSalvando(false);
    }
  };

  const usados = Object.values(destinos).filter(Boolean);
  return (
    <ModalBase titulo={inicial ? "Editar modelo de importação" : "Novo modelo de importação"} onFechar={onFechar} largura="max-w-4xl">
      <div className="space-y-4">
        <Campo rotulo="Nome do modelo">
          <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex.: Planilha TRC" className={classeInput} aria-label="Nome do modelo" />
        </Campo>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 p-4 text-sm font-bold text-slate-600 hover:border-blue-300 hover:bg-blue-50/40">
            <FileSpreadsheet className="h-5 w-5 text-[#1A35E6]" />
            Ler o cabeçalho de um arquivo de exemplo
            <input type="file" accept=".xlsx,.xls,.csv" className="sr-only" aria-label="Arquivo de exemplo" onChange={e => { void lerExemplo(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          <div className="flex gap-2">
            <input value={digitadas} onChange={e => setDigitadas(e.target.value)} placeholder="Ou digite: Colaborador; Curso; Data" className={classeInput} aria-label="Colunas digitadas" />
            <button type="button" className={botaoSecundario} onClick={() => { usarColunas(digitadas.split(/[;,\n\t]/)); setDigitadas(""); }}>Usar</button>
          </div>
        </div>

        {colunas.length > 0 && (
          <div>
            <p className="mb-2 text-xs text-slate-500">Embaixo de cada coluna da planilha, escolha onde ela entra. Colunas sem destino são ignoradas.</p>
            <div className="flex gap-2 overflow-x-auto pb-2" data-colunas-modelo>
              {colunas.map(c => (
                <div key={c} className="w-44 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-2" data-coluna={c}>
                  <p className="mb-2 truncate rounded-lg bg-white px-2 py-1.5 text-sm font-bold text-slate-700" title={c}>{c}</p>
                  <select aria-label={`Destino da coluna ${c}`} value={destinos[c] ?? ""} onChange={e => setDestinos(d => ({ ...d, [c]: e.target.value }))}
                    className={`${classeInput} !px-2 text-xs`}>
                    <option value="">— Ignorar —</option>
                    {DESTINOS.map(d => (
                      <option key={d.id} value={d.id} disabled={usados.includes(d.id) && destinos[c] !== d.id}>{d.rotulo}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className={botaoSecundario} onClick={onFechar}>Cancelar</button>
          <button type="button" className={botaoPrimario} disabled={salvando} onClick={() => void salvar()}>
            {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Salvar modelo
          </button>
        </div>
      </div>
    </ModalBase>
  );
}

function AbaModelos({ modelos, podeEditar, onMudou }: { modelos: ModeloImportacao[]; podeEditar: boolean; onMudou: () => void }) {
  const [editando, setEditando] = useState<ModeloImportacao | null | "novo">(null);
  const [erro, setErro] = useState<string | null>(null);
  const excluir = async (m: ModeloImportacao) => {
    if (!window.confirm(`Excluir o modelo "${m.nmModelo}"? Os treinamentos já importados continuam.`)) return;
    try { await servico.excluirModelo(m.id); onMudou(); } catch (e) { setErro(mensagem(e)); }
  };
  return (
    <Painel titulo="Modelos de importação" acoes={podeEditar && (
      <button type="button" className={botaoPrimario} onClick={() => setEditando("novo")}><Plus className="h-4 w-4" />Novo modelo de importação</button>
    )}>
      <p className="mb-4 text-sm text-slate-500">
        Cada modelo diz o que é cada coluna de uma planilha (a do TRC ou qualquer outra). Ex.: numa planilha "Funcionário", noutra
        "Colaborador" — as duas entram como Funcionário.
      </p>
      {erro && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {modelos.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          Nenhum modelo ainda. {podeEditar ? "Crie o primeiro lendo o cabeçalho de uma planilha de exemplo." : "Peça a quem edita para criar um."}
        </p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {modelos.map(m => (
            <li key={m.id} data-modelo={m.nmModelo} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-slate-800">{m.nmModelo}</p>
                {podeEditar && (
                  <div className="flex shrink-0 gap-1">
                    <button type="button" aria-label={`Editar ${m.nmModelo}`} onClick={() => setEditando(m)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
                    <button type="button" aria-label={`Excluir ${m.nmModelo}`} onClick={() => void excluir(m)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.colunas.map(c => {
                  const d = DESTINOS.find(x => x.id === m.destinos[c]);
                  return (
                    <span key={c} className={`rounded-lg px-2 py-0.5 text-xs ${d ? "bg-blue-50 text-[#1A35E6]" : "bg-slate-100 text-slate-400 line-through"}`}>
                      {c}{d ? ` → ${d.rotulo}` : ""}
                    </span>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      )}
      {editando && (
        <ModeloModal inicial={editando === "novo" ? null : editando} onFechar={() => setEditando(null)} onSalvo={() => { setEditando(null); onMudou(); }} />
      )}
    </Painel>
  );
}

// ---------------------------------------------------------------- importação

function AbaImportar({ modelos, podeEditar, onIrModelos, onGravado }: {
  modelos: ModeloImportacao[]; podeEditar: boolean; onIrModelos: () => void; onGravado: () => void;
}) {
  const [arquivo, setArquivo] = useState<{ nome: string; tabela: Tabela } | null>(null);
  const [idModelo, setIdModelo] = useState<number | "">(modelos[0]?.id ?? "");
  const [padrao, setPadrao] = useState("");
  const [previa, setPrevia] = useState<ResultadoImportacao | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [gravado, setGravado] = useState<ResultadoImportacao | null>(null);

  useEffect(() => { if (idModelo === "" && modelos[0]) setIdModelo(modelos[0].id); }, [modelos, idModelo]);
  const modelo = modelos.find(m => m.id === idModelo) ?? null;
  const semTreinamento = !!modelo && !Object.values(modelo.destinos).includes("treinamento");
  const faltando = modelo && arquivo ? colunasFaltando(modelo, arquivo.tabela.cabecalho) : [];
  const linhas = useMemo(() => (modelo && arquivo ? traduzir(arquivo.tabela, modelo) : []), [modelo, arquivo]);
  const destinosUsados = modelo ? DESTINOS.filter(d => Object.values(modelo.destinos).includes(d.id)) : [];

  const limpar = () => { setPrevia(null); setGravado(null); setErro(null); };
  const escolher = async (f: File | undefined) => {
    if (!f) return;
    limpar();
    try {
      const tabela = await lerArquivo(f);
      if (!tabela.linhas.length) { setErro("O arquivo não tem linhas depois do cabeçalho."); setArquivo(null); return; }
      setArquivo({ nome: f.name, tabela });
    } catch {
      setErro("Não consegui ler o arquivo. Use Excel (.xlsx, .xls) ou CSV.");
    }
  };

  const enviar = async (simular: boolean) => {
    if (!modelo || !arquivo) return;
    if (semTreinamento && !padrao.trim()) { setErro("Esse modelo não tem a coluna Treinamento: diga qual treinamento é essa planilha."); return; }
    setOcupado(true);
    setErro(null);
    try {
      const r = await servico.importar({ linhas, treinamentoPadrao: padrao.trim() || null, simular, linhaCabecalho: arquivo.tabela.linhaCabecalho });
      if (simular) setPrevia(r);
      else { setGravado(r); setPrevia(null); setArquivo(null); onGravado(); }
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setOcupado(false);
    }
  };

  if (!modelos.length) {
    return (
      <Painel titulo="Importar planilha">
        <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          Antes de importar, crie um modelo dizendo o que é cada coluna da planilha.
          <button type="button" className={`${botaoPrimario} mx-auto mt-3 flex`} onClick={onIrModelos}><Plus className="h-4 w-4" />Criar modelo</button>
        </p>
      </Painel>
    );
  }

  return (
    <Painel titulo="Importar planilha">
      <div className="grid gap-3 md:grid-cols-[1fr_1fr]">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 p-4 text-sm font-bold text-slate-600 hover:border-blue-300 hover:bg-blue-50/40">
          <Upload className="h-5 w-5 text-[#1A35E6]" />
          {arquivo ? `${arquivo.nome} (${arquivo.tabela.linhas.length} linhas)` : "Escolher Excel ou CSV"}
          <input type="file" accept=".xlsx,.xls,.csv" className="sr-only" aria-label="Planilha para importar" onChange={e => { void escolher(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo rotulo="Modelo">
            <select aria-label="Modelo" value={idModelo} onChange={e => { setIdModelo(Number(e.target.value)); limpar(); }} className={classeInput}>
              {modelos.map(m => <option key={m.id} value={m.id}>{m.nmModelo}</option>)}
            </select>
          </Campo>
          {semTreinamento && (
            <Campo rotulo="Treinamento desta planilha">
              <input value={padrao} onChange={e => { setPadrao(e.target.value); setPrevia(null); }} placeholder="Ex.: Integração" className={classeInput} aria-label="Treinamento desta planilha" />
            </Campo>
          )}
        </div>
      </div>

      {erro && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {gravado && (
        <p role="status" className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-sm font-bold text-teal-700">
          Importação gravada: {gravado.novos} novos e {gravado.atualizados} atualizados. Veja no Checklist.
        </p>
      )}

      {arquivo && modelo && (
        <div className="mt-4 space-y-3">
          {faltando.length > 0 && (
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800" data-aviso="colunas">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />Colunas do modelo que não vieram no arquivo: {faltando.join(", ")}.
            </p>
          )}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500"><tr>
                <th className="px-2 py-2">Linha</th>{destinosUsados.map(d => <th key={d.id} className="px-2 py-2">{d.rotulo}</th>)}
              </tr></thead>
              <tbody>
                {linhas.slice(0, 8).map((l, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    <td className="px-2 py-1.5 text-slate-400">{arquivo.tabela.linhaCabecalho + i + 1}</td>
                    {destinosUsados.map(d => <td key={d.id} className="px-2 py-1.5 text-slate-700">{l[d.id] || "—"}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {linhas.length > 8 && <p className="border-t border-slate-100 px-2 py-1.5 text-xs text-slate-400">… e mais {linhas.length - 8} linhas</p>}
          </div>
          {!previa ? (
            <button type="button" className={botaoPrimario} disabled={ocupado} onClick={() => void enviar(true)}>
              {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}Ver prévia
            </button>
          ) : (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4" data-previa>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([["Novos", previa.novos], ["Atualizados", previa.atualizados], ["Com erro", previa.erros.length], ["Duplicados", previa.duplicados.length]] as const).map(([r, v]) => (
                  <div key={r} className="rounded-xl bg-slate-50 p-3 text-center" data-contagem={r}>
                    <p className="text-2xl font-black tabular-nums text-slate-800">{v}</p><p className="text-xs font-bold uppercase text-slate-500">{r}</p>
                  </div>
                ))}
              </div>
              {[...previa.erros.map(a => ({ ...a, tipo: "Erro" })), ...previa.duplicados.map(a => ({ ...a, tipo: "Duplicado" }))].length > 0 && (
                <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">
                  {previa.erros.map(a => <li key={`e${a.linha}`} className="text-red-700">Linha {a.linha}: {a.mensagem} (não entra)</li>)}
                  {previa.duplicados.map(a => <li key={`d${a.linha}`} className="text-amber-700">Linha {a.linha}: {a.mensagem}</li>)}
                </ul>
              )}
              {previa.ignorados > 0 && <p className="text-xs text-slate-400">{previa.ignorados} linhas vazias ignoradas.</p>}
              <div className="flex flex-wrap gap-2">
                {podeEditar ? (
                  <button type="button" className={botaoPrimario} disabled={ocupado || previa.novos + previa.atualizados === 0} onClick={() => void enviar(false)}>
                    {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}Gravar importação
                  </button>
                ) : <p className="text-sm text-slate-500">Seu acesso é só de leitura: a prévia não grava.</p>}
                <button type="button" className={botaoSecundario} onClick={() => setPrevia(null)}>Voltar</button>
              </div>
            </div>
          )}
        </div>
      )}
    </Painel>
  );
}

// ---------------------------------------------------------------- checklist e painel

function ModalNomes({ titulo, nomes, onFechar }: { titulo: string; nomes: string[]; onFechar: () => void }) {
  const [copiado, setCopiado] = useState(false);
  const texto = nomes.join("\n");
  const copiar = async () => {
    try { await navigator.clipboard.writeText(texto); setCopiado(true); } catch { setCopiado(false); }
  };
  return (
    <ModalBase titulo={titulo} onFechar={onFechar}>
      <p className="mb-2 text-sm text-slate-500">{nomes.length} pessoas. Copie a lista para procurar no Snag, onde o treinamento é feito.</p>
      <textarea readOnly value={texto} rows={Math.min(12, Math.max(4, nomes.length))} aria-label="Lista de nomes" className={`${classeInput} font-mono`} onFocus={e => e.target.select()} />
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" className={botaoSecundario} onClick={onFechar}>Fechar</button>
        <button type="button" className={botaoPrimario} onClick={() => void copiar()}><Copy className="h-4 w-4" />{copiado ? "Copiado!" : "Copiar lista"}</button>
      </div>
    </ModalBase>
  );
}

function AbaChecklist({ registros, podeEditar, onIrImportar, onMudou }: {
  registros: RegistroTreinamento[]; podeEditar: boolean; onIrImportar: () => void; onMudou: () => void;
}) {
  const hoje = hojeIso();
  const [f, setF] = useState<FiltrosTreinamento>(FILTROS_VAZIOS);
  const [lista, setLista] = useState<{ titulo: string; nomes: string[] } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const campo = <K extends keyof FiltrosTreinamento>(k: K, v: FiltrosTreinamento[K]) => setF(a => ({ ...a, [k]: v }));
  // Os indicadores seguem os filtros de função, empresa e treinamento (não o próprio indicador nem o status).
  const base = useMemo(() => filtrar(registros, { ...f, situacao: "", ativos: "", indicador: "", busca: "" }, hoje), [registros, f, hoje]);
  const ind = useMemo(() => indicadores(base, hoje), [base, hoje]);
  const visiveis = useMemo(() => filtrar(registros, f, hoje), [registros, f, hoje]);
  const contagem = contarPorSituacao(visiveis, hoje);

  const clicarIndicador = (qual: "semTreinamento" | "avaliacaoPendente") => {
    setF(a => ({ ...a, indicador: a.indicador === qual ? "" : qual, situacao: "", ativos: "", busca: "" }));
    setLista({ titulo: qual === "semTreinamento" ? "Ativos sem treinamento" : "Ativos com avaliação pendente", nomes: ind[qual] });
  };
  const excluir = async (r: RegistroTreinamento) => {
    if (!window.confirm(`Excluir ${r.nmTreinamento} de ${r.nmFuncionario}?`)) return;
    try { await servico.excluirRegistro(r.id); onMudou(); } catch (e) { setErro(mensagem(e)); }
  };

  if (!registros.length) {
    return (
      <Painel titulo="Checklist de treinamentos">
        <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          Nenhum treinamento importado nesta obra.
          <button type="button" className={`${botaoPrimario} mx-auto mt-3 flex`} onClick={onIrImportar}><Upload className="h-4 w-4" />Importar planilha</button>
        </p>
      </Painel>
    );
  }

  const seletor = (k: "funcao" | "empresa" | "treinamento", rotulo: string, valores: string[]) => (
    <select aria-label={rotulo} value={f[k]} onChange={e => campo(k, e.target.value)} className={classeInput}>
      <option value="">{rotulo}: todas</option>
      {valores.map(v => <option key={v} value={v}>{v}</option>)}
    </select>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:ml-auto lg:max-w-2xl" aria-label="Painel de indicadores">
        {([
          ["semTreinamento", "Ativos sem treinamento", UserX, "text-red-600", "bg-red-50"],
          ["avaliacaoPendente", "Ativos com avaliação pendente", ClipboardCheck, "text-amber-600", "bg-amber-50"],
        ] as const).map(([id, rotulo, Icone, cor, fundo]) => (
          <button key={id} type="button" data-indicador={id} onClick={() => clicarIndicador(id)}
            className={`flex items-center gap-3 rounded-2xl border bg-white p-3 text-left shadow-sm hover:bg-slate-50 ${f.indicador === id ? "border-blue-300 ring-2 ring-blue-100" : "border-slate-200"}`}>
            <span className={`rounded-xl p-2.5 ${fundo} ${cor}`}><Icone className="h-5 w-5" /></span>
            <span className="min-w-0">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">{rotulo}</span>
              <span className="text-2xl font-black tabular-nums text-slate-800" data-valor>{ind[id].length}</span>
              <span className="ml-2 text-xs text-slate-400">ver nomes</span>
            </span>
          </button>
        ))}
      </div>

      <Painel titulo="Checklist de treinamentos" acoes={
        <p className="text-xs text-slate-500" data-resumo>
          {visiveis.length} treinamentos · {pessoas(visiveis)} pessoas · {contagem.treinado} treinados · {contagem.pendente} pendentes · {contagem.vencido} vencidos
        </p>
      }>
        <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input value={f.busca} onChange={e => campo("busca", e.target.value)} placeholder="Buscar nome, treinamento ou documento" aria-label="Buscar" className={`${classeInput} pl-9`} />
          </div>
          {seletor("funcao", "Função", opcoes(registros, "nmFuncao"))}
          {seletor("empresa", "Empresa", opcoes(registros, "nmEmpresa"))}
          {seletor("treinamento", "Treinamento", opcoes(registros, "nmTreinamento"))}
          <select aria-label="Status" value={f.situacao} onChange={e => campo("situacao", e.target.value as FiltrosTreinamento["situacao"])} className={classeInput}>
            <option value="">Status: todos</option>
            {(Object.keys(ROTULO_SITUACAO) as Situacao[]).map(s => <option key={s} value={s}>{ROTULO_SITUACAO[s]}</option>)}
          </select>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          {(["", "ativos", "inativos"] as const).map(a => (
            <button key={a || "todos"} type="button" onClick={() => campo("ativos", a)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${f.ativos === a ? "bg-[#1A35E6] text-white" : "bg-slate-100 text-slate-600"}`}>
              {a === "" ? "Todos" : a === "ativos" ? "Ativos na obra" : "Inativos"}
            </button>
          ))}
          {f !== FILTROS_VAZIOS && JSON.stringify(f) !== JSON.stringify(FILTROS_VAZIOS) && (
            <button type="button" onClick={() => setF(FILTROS_VAZIOS)} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              <X className="h-3 w-3" />Limpar filtros
            </button>
          )}
          {f.indicador && <span className="text-xs text-blue-700">Mostrando só: {f.indicador === "semTreinamento" ? "ativos sem treinamento" : "ativos com avaliação pendente"}</span>}
        </div>
        {erro && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-slate-500"><tr className="border-b border-slate-200">
              <th className="py-2 pr-2">Funcionário</th><th className="px-2">Treinamento</th><th className="px-2">Função</th><th className="px-2">Empresa</th>
              <th className="px-2">Data</th><th className="px-2">Validade</th><th className="px-2">Status</th>{podeEditar && <th className="w-8" />}
            </tr></thead>
            <tbody>
              {visiveis.map(r => {
                const s = situacao(r, hoje);
                return (
                  <tr key={r.id} data-registro={`${r.nmFuncionario}|${r.nmTreinamento}`} data-situacao={s} className="border-b border-slate-100">
                    <td className="py-2 pr-2 font-bold text-slate-800">
                      {r.nmFuncionario}
                      {!r.ativo && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500">inativo</span>}
                      {r.avaliacaoPendente && <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-700">avaliação</span>}
                    </td>
                    <td className="px-2 text-slate-700">{r.nmTreinamento}</td>
                    <td className="px-2 text-slate-500">{r.nmFuncao ?? "—"}</td>
                    <td className="px-2 text-slate-500">{r.nmEmpresa ?? "—"}</td>
                    <td className="px-2 tabular-nums text-slate-500">{dataBr(r.dtTreinamento)}</td>
                    <td className="px-2 tabular-nums text-slate-500">{dataBr(r.dtValidade)}</td>
                    <td className="px-2"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${ESTILO_SITUACAO[s]}`}>{ROTULO_SITUACAO[s]}</span></td>
                    {podeEditar && (
                      <td><button type="button" aria-label={`Excluir ${r.nmTreinamento} de ${r.nmFuncionario}`} onClick={() => void excluir(r)} className="rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!visiveis.length && <p className="py-6 text-center text-sm text-slate-500">Nada com esses filtros.</p>}
        </div>
      </Painel>
      {lista && <ModalNomes titulo={lista.titulo} nomes={lista.nomes} onFechar={() => setLista(null)} />}
    </div>
  );
}

// ---------------------------------------------------------------- página

/**
 * Controle de treinamentos (TRC): modelos de importação (o que é cada coluna) → importação com prévia →
 * checklist de quem já foi treinado e o painel com os ativos sem treinamento e com avaliação pendente.
 */
export default function Treinamentos() {
  const { usuario } = useAuth();
  const { idObra, obra } = useObra();
  const podeEditar = podeAcessar(usuario?.permissoes, "TREINAMENTOS", "ESCRITA");
  const [aba, setAba] = useState<Aba>("checklist");
  const [modelos, setModelos] = useState<ModeloImportacao[]>([]);
  const [registros, setRegistros] = useState<RegistroTreinamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (idObra == null) return;
    setErro(null);
    try {
      const [m, r] = await Promise.all([servico.modelos(), servico.registros()]);
      setModelos(m);
      setRegistros(r);
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setCarregando(false);
    }
  }, [idObra]);
  useEffect(() => { setCarregando(true); void carregar(); }, [carregar]);

  const passos: { id: Aba; rotulo: string; n: number }[] = [
    { id: "modelos", rotulo: "Modelos", n: 1 },
    { id: "importar", rotulo: "Importar", n: 2 },
    { id: "checklist", rotulo: "Checklist", n: 3 },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <CabecalhoPagina icone={GraduationCap} titulo="Treinamentos" subtitulo={`Quem já foi treinado${obra ? ` na ${obra.nmObra}` : ""}, a partir da planilha do TRC ou de qualquer outra`} />
      <nav className="mb-4 flex gap-2 overflow-x-auto" aria-label="Etapas" data-tutorial="treinamentos-etapas">
        {passos.map(p => (
          <button key={p.id} type="button" onClick={() => setAba(p.id)} aria-current={aba === p.id ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${aba === p.id ? "bg-[#1A35E6] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${aba === p.id ? "bg-white/20" : "bg-slate-100"}`}>{p.n}</span>{p.rotulo}
          </button>
        ))}
      </nav>
      {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {carregando ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
      ) : aba === "modelos" ? (
        <AbaModelos modelos={modelos} podeEditar={podeEditar} onMudou={() => void carregar()} />
      ) : aba === "importar" ? (
        <AbaImportar modelos={modelos} podeEditar={podeEditar} onIrModelos={() => setAba("modelos")} onGravado={() => void carregar()} />
      ) : (
        <AbaChecklist registros={registros} podeEditar={podeEditar} onIrImportar={() => setAba(modelos.length ? "importar" : "modelos")} onMudou={() => void carregar()} />
      )}
    </div>
  );
}
