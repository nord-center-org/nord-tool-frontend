import { useMemo, useRef, useState } from "react";
import { Copy, Database, Download, FolderOpen } from "lucide-react";

import DiagramaTabelas from "@/react-app/components/sql/DiagramaTabelas";
import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import { LIMITE_LINHAS, deduzirTipo, lerCsv, montarSql, nomesSql, sqlUsuario, type ColunaSql, type Dialeto, type Permissao, type TipoColuna } from "@/react-app/utils/csvSql";
import { decodificar, detectar } from "@/react-app/utils/editorCodigo";

type Aba = "csv" | "diagrama" | "usuario";
const TIPOS: { id: TipoColuna; rotulo: string }[] = [
  { id: "texto", rotulo: "Texto" }, { id: "inteiro", rotulo: "Inteiro" }, { id: "decimal", rotulo: "Decimal" },
  { id: "data", rotulo: "Data" }, { id: "data_hora", rotulo: "Data e hora" }, { id: "booleano", rotulo: "Sim ou não" },
];
const LIMITE_ARQUIVO = 20 * 1024 * 1024;
const LINHAS_PREVIA = 80;

async function lerTexto(f: File): Promise<string> {
  const bytes = new Uint8Array(await f.arrayBuffer());
  return decodificar(bytes, detectar(bytes));
}

/** CSV e SQL com prévia (SPEC-40 E095, parte 1): tudo é montado aqui, sem conectar em banco nenhum. */
export default function FerramentaCsvSql() {
  const [aba, setAba] = useState<Aba>("csv");
  const [dialeto, setDialeto] = useState<Dialeto>("postgres");
  const [aviso, setAviso] = useState<string | null>(null);
  const entradaCsv = useRef<HTMLInputElement>(null);
  const entradaSql = useRef<HTMLInputElement>(null);
  const [csv, setCsv] = useState<{ nome: string; linhas: string[][] } | null>(null);
  const [comCabecalho, setComCabecalho] = useState(true);
  const [tabela, setTabela] = useState("");
  const [criar, setCriar] = useState(true);
  const [colunas, setColunas] = useState<ColunaSql[]>([]);
  const [ddl, setDdl] = useState("");
  const [usuario, setUsuario] = useState({ nome: "leitor", banco: "nordtool", host: "%", permissao: "leitura" as Permissao });

  const dados = useMemo(() => (csv ? (comCabecalho ? csv.linhas.slice(1) : csv.linhas) : []), [csv, comCabecalho]);
  const preparar = (linhas: string[][], cabecalho: boolean) => {
    const n = Math.max(...linhas.map(l => l.length));
    const corpo = cabecalho ? linhas.slice(1) : linhas;
    const nomes = nomesSql(Array.from({ length: n }, (_, i) => (cabecalho ? linhas[0][i] ?? "" : `coluna_${i + 1}`)));
    setColunas(nomes.map((nome, i) => ({ nome, tipo: deduzirTipo(corpo.slice(0, 5000).map(l => l[i] ?? "")) })));
  };
  const abrirCsv = async (f: File) => {
    setAviso(null);
    if (f.size > LIMITE_ARQUIVO) { setAviso("O arquivo passa de 20 MB. Divida em partes menores."); return; }
    const { linhas } = lerCsv(await lerTexto(f));
    if (!linhas.length) { setAviso("O arquivo está vazio."); return; }
    if (linhas.length > LIMITE_LINHAS) { setAviso(`O arquivo tem mais de ${LIMITE_LINHAS.toLocaleString("pt-BR")} linhas. Divida em partes menores.`); return; }
    setCsv({ nome: f.name, linhas }); setTabela(nomesSql([f.name.replace(/\.[^.]+$/, "")])[0]);
    preparar(linhas, comCabecalho);
  };
  const resultado = useMemo(() => (csv && colunas.length && tabela.trim() ? montarSql(tabela.trim(), colunas, dados, dialeto, criar) : null), [csv, colunas, dados, dialeto, criar, tabela]);
  const previa = useMemo(() => resultado?.sql.split("\n").slice(0, LINHAS_PREVIA).join("\n") ?? "", [resultado]);
  const sqlDoUsuario = usuario.nome.trim() && usuario.banco.trim() ? sqlUsuario(usuario.nome.trim(), usuario.banco.trim(), usuario.permissao, dialeto, usuario.host.trim() || "%") : "";

  const copiar = async (texto: string) => {
    try { await navigator.clipboard.writeText(texto); setAviso("SQL copiado."); } catch { setAviso("O navegador não deixou copiar. Use Baixar .sql."); }
  };
  const baixarSql = (texto: string, nome: string) => baixarArquivo(new File([texto], `${nomeDeArquivo(nome, "consulta")}.sql`, { type: "application/sql" }));

  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  const campo = "rounded-lg border border-slate-200 px-2 py-1 text-xs";
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Database className="h-5 w-5 text-blue-600" />CSV e SQL</h1>
        <label className="flex items-center gap-1 text-xs font-bold text-slate-700">Banco
          <select value={dialeto} onChange={e => setDialeto(e.target.value as Dialeto)} className={campo}><option value="postgres">PostgreSQL</option><option value="mysql">MySQL</option></select>
        </label>
      </div>
      <p className="text-xs text-slate-500">Monta o SQL aqui mesmo, sem conectar em banco nenhum. Confira a prévia e rode no seu cliente SQL.</p>
      <div role="tablist" className="flex gap-1">
        {([["csv", "CSV para SQL"], ["diagrama", "Diagrama das tabelas"], ["usuario", "Usuário e permissões"]] as const).map(([id, rotulo]) => (
          <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => { setAba(id); setAviso(null); }} className={`${botao} ${aba === id ? "border-blue-600 bg-blue-600 text-white" : ""}`}>{rotulo}</button>
        ))}
      </div>
      {aviso && <p role="status" className="rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-800">{aviso}</p>}

      {aba === "csv" && (
        <section className="flex flex-col gap-2">
          <input ref={entradaCsv} type="file" accept=".csv,.txt,.tsv,text/csv" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrirCsv(f); }} />
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" onClick={() => entradaCsv.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 font-bold text-white"><FolderOpen className="h-4 w-4" />Abrir CSV</button>
            {csv && <>
              <span className="text-slate-600">{csv.nome}: {dados.length.toLocaleString("pt-BR")} linhas</span>
              <label className="flex items-center gap-1"><input type="checkbox" checked={comCabecalho} onChange={e => { setComCabecalho(e.target.checked); preparar(csv.linhas, e.target.checked); }} />Primeira linha é o cabeçalho</label>
              <label className="flex items-center gap-1">Tabela <input value={tabela} onChange={e => setTabela(e.target.value.slice(0, 60))} className={campo} /></label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={criar} onChange={e => setCriar(e.target.checked)} />Incluir CREATE TABLE</label>
            </>}
          </div>
          {csv && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2">
              <table className="text-xs">
                <thead><tr>{colunas.map((c, i) => (
                  <th key={i} className="p-1 text-left align-top">
                    <input value={c.nome} aria-label={`Nome da coluna ${i + 1}`} onChange={e => setColunas(cs => cs.map((x, j) => (j === i ? { ...x, nome: e.target.value.slice(0, 60) } : x)))} className={`${campo} w-32 font-bold`} />
                    <select value={c.tipo} aria-label={`Tipo da coluna ${i + 1}`} onChange={e => setColunas(cs => cs.map((x, j) => (j === i ? { ...x, tipo: e.target.value as TipoColuna } : x)))} className={`${campo} mt-1 block w-32`}>
                      {TIPOS.map(t => <option key={t.id} value={t.id}>{t.rotulo}</option>)}
                    </select>
                  </th>
                ))}</tr></thead>
                <tbody>{dados.slice(0, 5).map((l, i) => <tr key={i}>{colunas.map((_, j) => <td key={j} className="max-w-32 truncate p-1 text-slate-600">{l[j] ?? ""}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
          {resultado && <>
            {resultado.problemas > 0 && <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{resultado.problemas} {resultado.problemas === 1 ? "valor não cabe" : "valores não cabem"} no tipo escolhido e {resultado.problemas === 1 ? "foi" : "foram"} como texto. Troque o tipo da coluna para Texto ou corrija o CSV.</p>}
            <pre className="max-h-[45vh] overflow-auto rounded-2xl bg-slate-900 p-3 text-xs text-slate-100">{previa}{resultado.sql.split("\n").length > LINHAS_PREVIA ? "\n…" : ""}</pre>
            <div className="flex gap-2">
              <button type="button" className={botao} onClick={() => void copiar(resultado.sql)}><Copy className="h-4 w-4" />Copiar SQL</button>
              <button type="button" className={botao} onClick={() => baixarSql(resultado.sql, tabela)}><Download className="h-4 w-4" />Baixar .sql</button>
            </div>
          </>}
        </section>
      )}

      {aba === "diagrama" && (
        <section className="flex flex-col gap-2">
          <input ref={entradaSql} type="file" accept=".sql,.txt" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { if (f.size > LIMITE_ARQUIVO) setAviso("O arquivo passa de 20 MB."); else void lerTexto(f).then(setDdl); } }} />
          <div className="flex gap-2"><button type="button" className={botao} onClick={() => entradaSql.current?.click()}><FolderOpen className="h-4 w-4" />Abrir .sql</button></div>
          <textarea value={ddl} onChange={e => setDdl(e.target.value)} rows={6} placeholder="CREATE TABLE obra (id INT PRIMARY KEY, nome VARCHAR(120));" aria-label="SQL com CREATE TABLE" className={`${campo} font-mono`} />
          <DiagramaTabelas sql={ddl} />
        </section>
      )}

      {aba === "usuario" && (
        <section className="flex flex-col gap-2 text-xs">
          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-1">Usuário <input value={usuario.nome} onChange={e => setUsuario(u => ({ ...u, nome: e.target.value.slice(0, 60) }))} className={campo} /></label>
            <label className="flex items-center gap-1">Banco <input value={usuario.banco} onChange={e => setUsuario(u => ({ ...u, banco: e.target.value.slice(0, 60) }))} className={campo} /></label>
            {dialeto === "mysql" && <label className="flex items-center gap-1">De onde <input value={usuario.host} onChange={e => setUsuario(u => ({ ...u, host: e.target.value.slice(0, 60) }))} className={campo} /></label>}
            <label className="flex items-center gap-1">Permissão
              <select value={usuario.permissao} onChange={e => setUsuario(u => ({ ...u, permissao: e.target.value as Permissao }))} className={campo}>
                <option value="leitura">Só ler</option><option value="escrita">Ler e gravar</option><option value="tudo">Tudo</option>
              </select>
            </label>
          </div>
          <p className="text-slate-500">A senha sai como TROQUE_PELA_SENHA. Troque no seu cliente SQL na hora de rodar, para ela não ficar em arquivo nem na área de transferência.</p>
          {sqlDoUsuario && <>
            <pre className="overflow-auto rounded-2xl bg-slate-900 p-3 text-slate-100">{sqlDoUsuario}</pre>
            <div className="flex gap-2">
              <button type="button" className={botao} onClick={() => void copiar(sqlDoUsuario)}><Copy className="h-4 w-4" />Copiar SQL</button>
              <button type="button" className={botao} onClick={() => baixarSql(sqlDoUsuario, `usuario-${usuario.nome}`)}><Download className="h-4 w-4" />Baixar .sql</button>
            </div>
          </>}
        </section>
      )}
    </div>
  );
}
