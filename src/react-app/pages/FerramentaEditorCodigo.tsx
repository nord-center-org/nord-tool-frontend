import { useEffect, useRef, useState, type KeyboardEvent as EventoTecla } from "react";
import { Code2, Download, FilePlus2, FolderOpen, Replace, Save, Search, WrapText } from "lucide-react";

import AbrirNoVsCode from "@/react-app/components/AbrirNoVsCode";
import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import {
  LIMITE_BYTES, achar, codificar, decodificar, detectar, fimDeLinha, linguagem, linhaColuna, paraEditar, paraGravar, recuar, trocarTodos,
  type Codificacao, type FimDeLinha,
} from "@/react-app/utils/editorCodigo";

interface Aberto { nome: string; codificacao: Codificacao; fim: FimDeLinha; original: string; alca?: FileSystemFileHandle }
type JanelaComArquivos = Window & { showOpenFilePicker?: (o?: object) => Promise<FileSystemFileHandle[]> };
const CODIFICACOES: Codificacao[] = ["utf-8", "utf-8-bom", "windows-1252", "utf-16le"];

/** Editor de código leve (SPEC-40 E099, parte 1): abre um arquivo de texto do aparelho e grava na mesma codificação. */
export default function FerramentaEditorCodigo() {
  const area = useRef<HTMLTextAreaElement>(null);
  const numeros = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const [aberto, setAberto] = useState<Aberto | null>(null);
  const [texto, setTexto] = useState("");
  const [cursor, setCursor] = useState(0);
  const [quebrar, setQuebrar] = useState(false);
  const [busca, setBusca] = useState({ termo: "", novo: "", diferenciar: false, aberta: false });
  const [aviso, setAviso] = useState<string | null>(null);
  const mudou = !!aberto && texto !== aberto.original;

  useEffect(() => {
    if (!mudou) return;
    const sair = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", sair);
    return () => window.removeEventListener("beforeunload", sair);
  }, [mudou]);

  const carregar = async (f: File, alca?: FileSystemFileHandle) => {
    if (mudou && !window.confirm("As mudanças neste arquivo ainda não foram gravadas. Abrir outro mesmo assim?")) return;
    if (f.size > LIMITE_BYTES) { setAviso("O editor leve abre arquivos de até 5 MB."); return; }
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (bytes.subarray(0, 8000).includes(0) && detectar(bytes) !== "utf-16le") { setAviso("Esse arquivo não parece texto. O editor leve abre código e texto."); return; }
    const c = detectar(bytes), bruto = decodificar(bytes, c), t = paraEditar(bruto);
    setAberto({ nome: f.name, codificacao: c, fim: fimDeLinha(bruto), original: t, alca }); setTexto(t); setAviso(null); setCursor(0);
  };
  const abrir = async () => {
    const j = window as JanelaComArquivos;
    if (!j.showOpenFilePicker) { entrada.current?.click(); return; }
    try { const [alca] = await j.showOpenFilePicker(); await carregar(await alca.getFile(), alca); }
    catch (e) { if (!(e instanceof DOMException && e.name === "AbortError")) setAviso("Não consegui abrir o arquivo."); }
  };
  const novo = () => {
    if (mudou && !window.confirm("As mudanças ainda não foram gravadas. Começar um arquivo novo mesmo assim?")) return;
    setAberto({ nome: "novo.txt", codificacao: "utf-8", fim: "CRLF", original: "" }); setTexto(""); setAviso(null);
  };

  const bytesParaGravar = () => {
    if (!aberto) return null;
    const r = codificar(paraGravar(texto, aberto.fim), aberto.codificacao);
    if (r.perdidos && !window.confirm(`${r.perdidos} caractere(s) não existem em ${aberto.codificacao} e vão virar "?". Gravar assim mesmo? Em UTF-8 nada se perde.`)) return null;
    return r.bytes;
  };
  const gravar = async () => {
    const bytes = bytesParaGravar();
    if (!bytes || !aberto?.alca) return;
    try {
      const w = await aberto.alca.createWritable();
      await w.write(bytes as Uint8Array<ArrayBuffer>); await w.close();
      setAberto({ ...aberto, original: texto }); setAviso(`${aberto.nome} gravado.`);
    } catch (e) { setAviso(e instanceof DOMException && e.name === "NotAllowedError" ? "O navegador não deixou gravar no arquivo. Use Baixar cópia." : "Não consegui gravar o arquivo. Use Baixar cópia."); }
  };
  const baixar = () => { const b = bytesParaGravar(); if (b && aberto) baixarArquivo(new File([b as Uint8Array<ArrayBuffer>], aberto.nome, { type: "text/plain" })); };

  const selecionar = (ini: number, fim: number) => requestAnimationFrame(() => { area.current?.focus(); area.current?.setSelectionRange(ini, fim); setCursor(ini); });
  const proximo = () => {
    const pos = achar(texto, busca.termo, busca.diferenciar);
    if (!pos.length) { setAviso("Não achei."); return; }
    const depois = pos.find(p => p > (area.current?.selectionStart ?? 0)) ?? pos[0];
    setAviso(`${pos.length} encontrado(s).`); selecionar(depois, depois + busca.termo.length);
  };
  const trocar = () => { const r = trocarTodos(texto, busca.termo, busca.novo, busca.diferenciar); setTexto(r.texto); setAviso(`${r.trocas} troca(s).`); };

  const tecla = (e: EventoTecla<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (e.key === "Tab") {
      e.preventDefault();
      const r = recuar(texto, el.selectionStart, el.selectionEnd, e.shiftKey);
      setTexto(r.texto); selecionar(r.ini, r.fim);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (aberto?.alca) void gravar(); else baixar(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") { e.preventDefault(); setBusca(b => ({ ...b, aberta: true })); }
  };

  const lc = linhaColuna(texto, cursor), linhas = texto.split("\n").length;
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Code2 className="h-5 w-5 text-blue-600" />Editor de código{aberto ? ` · ${aberto.nome}${mudou ? " •" : ""}` : ""}</h1>
        <input ref={entrada} type="file" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void carregar(f); }} />
        <button type="button" className={botao} onClick={novo}><FilePlus2 className="h-4 w-4" />Novo</button>
        <button type="button" onClick={() => void abrir()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700"><FolderOpen className="h-4 w-4" />Abrir arquivo</button>
      </div>
      <p className="text-xs text-slate-500">Para código e texto de até 5 MB. O arquivo é gravado na mesma codificação e no mesmo fim de linha em que veio, e só quando você manda gravar.</p>
      <AbrirNoVsCode />
      {aberto && (
        <>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button type="button" className={botao} disabled={!aberto.alca || !mudou} onClick={() => void gravar()} title={aberto.alca ? "" : "Neste aparelho, use Baixar cópia"}><Save className="h-4 w-4" />Gravar</button>
            <button type="button" className={botao} onClick={baixar}><Download className="h-4 w-4" />Baixar cópia</button>
            <button type="button" className={botao} aria-pressed={busca.aberta} onClick={() => setBusca(b => ({ ...b, aberta: !b.aberta }))}><Search className="h-4 w-4" />Achar e trocar</button>
            <button type="button" className={botao} aria-pressed={quebrar} onClick={() => setQuebrar(q => !q)}><WrapText className="h-4 w-4" />Quebrar linhas</button>
            <select value={aberto.codificacao} onChange={e => setAberto({ ...aberto, codificacao: e.target.value as Codificacao })} aria-label="Codificação ao gravar" className="rounded-lg border border-slate-200 px-2 py-1">
              {CODIFICACOES.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
            </select>
            <select value={aberto.fim} onChange={e => setAberto({ ...aberto, fim: e.target.value as FimDeLinha })} aria-label="Fim de linha ao gravar" className="rounded-lg border border-slate-200 px-2 py-1">
              <option value="CRLF">CRLF (Windows)</option><option value="LF">LF (Linux e Mac)</option>
            </select>
          </div>
          {busca.aberta && (
            <form className="flex flex-wrap items-center gap-1.5 text-xs" onSubmit={e => { e.preventDefault(); proximo(); }}>
              <input value={busca.termo} onChange={e => setBusca(b => ({ ...b, termo: e.target.value }))} placeholder="Achar" aria-label="Achar" className="rounded-lg border border-slate-200 px-2 py-1 font-mono" />
              <input value={busca.novo} onChange={e => setBusca(b => ({ ...b, novo: e.target.value }))} placeholder="Trocar por" aria-label="Trocar por" className="rounded-lg border border-slate-200 px-2 py-1 font-mono" />
              <label className="flex items-center gap-1"><input type="checkbox" checked={busca.diferenciar} onChange={e => setBusca(b => ({ ...b, diferenciar: e.target.checked }))} />Diferenciar maiúsculas</label>
              <button type="submit" className={botao} disabled={!busca.termo}><Search className="h-4 w-4" />Próximo</button>
              <button type="button" className={botao} disabled={!busca.termo} onClick={trocar}><Replace className="h-4 w-4" />Trocar todos</button>
            </form>
          )}
          {aviso && <p role="status" className="text-xs text-slate-600">{aviso}</p>}
          <div className="flex h-[65vh] overflow-hidden rounded-2xl border border-slate-200 bg-white font-mono text-[13px] leading-5 shadow-sm">
            {!quebrar && (
              <div ref={numeros} aria-hidden className="select-none overflow-hidden border-r border-slate-100 bg-slate-50 px-2 py-2 text-right text-slate-400">
                {Array.from({ length: Math.min(linhas, 50_000) }, (_, i) => <div key={i}>{i + 1}</div>)}
              </div>
            )}
            <textarea ref={area} value={texto} spellCheck={false} wrap={quebrar ? "soft" : "off"} aria-label="Conteúdo do arquivo"
              onChange={e => { setTexto(e.target.value); setCursor(e.target.selectionStart); }} onKeyDown={tecla}
              onSelect={e => setCursor(e.currentTarget.selectionStart)} onScroll={e => { if (numeros.current) numeros.current.scrollTop = e.currentTarget.scrollTop; }}
              className={`h-full flex-1 resize-none p-2 outline-none ${quebrar ? "whitespace-pre-wrap" : "whitespace-pre"}`} />
          </div>
          <p className="text-xs text-slate-500">{linguagem(aberto.nome)} · linha {lc.linha}, coluna {lc.coluna} · {linhas} linhas · Tab recua, Shift+Tab volta, Ctrl+S grava, Ctrl+F acha</p>
        </>
      )}
    </div>
  );
}
