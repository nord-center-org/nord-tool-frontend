import { useEffect, useState, type ClipboardEvent as EventoColar } from "react";
import { ClipboardCheck, ClipboardPaste, Copy, Plus, Trash2, Type } from "lucide-react";

import AtalhoColarLimpo from "@/react-app/components/AtalhoColarLimpo";
import { sanitizarHtml } from "@/react-app/components/bloco/documento";
import {
  LIMITE_TEXTO, PADRAO, expandir, guardarAtalhos, lerAtalhos, limpar, salvarAtalho, type Atalho, type Caixa, type Opcoes, type Quebras,
} from "@/react-app/utils/textoLimpo";

const QUEBRAS: { id: Quebras; rotulo: string }[] = [{ id: "manter", rotulo: "Manter linhas" }, { id: "paragrafos", rotulo: "Juntar linhas cortadas" }, { id: "uma-linha", rotulo: "Tudo numa linha" }];
const CAIXAS: { id: Caixa; rotulo: string }[] = [{ id: "manter", rotulo: "Como veio" }, { id: "frase", rotulo: "Frase" }, { id: "minusculas", rotulo: "minúsculas" }, { id: "maiusculas", rotulo: "MAIÚSCULAS" }];

/** Colar limpo ou formatado e atalhos de texto (SPEC-40 E037, parte 1), no próprio aparelho. */
export default function FerramentaColarLimpo() {
  const [bruto, setBruto] = useState("");
  const [html, setHtml] = useState("");
  const [opcoes, setOpcoes] = useState<Opcoes>(PADRAO);
  const [usarAtalhos, setUsarAtalhos] = useState(true);
  const [atalhos, setAtalhos] = useState<Atalho[]>(() => lerAtalhos(localStorage));
  const [novo, setNovo] = useState<Atalho>({ atalho: ";", texto: "" });
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => guardarAtalhos(localStorage, atalhos), [atalhos]);
  const limpo = limpar(usarAtalhos ? expandir(bruto, atalhos) : bruto, opcoes);

  const aoColar = (e: EventoColar<HTMLTextAreaElement>) => {
    const h = e.clipboardData.getData("text/html");
    setHtml(h ? sanitizarHtml(h).slice(0, 200_000) : "");
  };
  const copiar = async (texto: string, comoHtml?: string) => {
    try {
      if (comoHtml && typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([comoHtml], { type: "text/html" }), "text/plain": new Blob([texto], { type: "text/plain" }) })]);
      } else await navigator.clipboard.writeText(texto);
      setAviso(comoHtml ? "Copiado com a formatação." : "Copiado limpo. Cole onde quiser.");
    } catch { setAviso("O navegador não deixou copiar. Selecione o texto e copie à mão."); }
  };
  const colarDaArea = async () => {
    try { setBruto((await navigator.clipboard.readText()).slice(0, 200_000)); setHtml(""); }
    catch { setAviso("O navegador não deixou ler a área de transferência. Aperte Ctrl+V na caixa."); }
  };
  const guardar = () => { const r = salvarAtalho(atalhos, novo); if (typeof r === "string") setAviso(r); else { setAtalhos(r); setNovo({ atalho: ";", texto: "" }); setAviso(null); } };

  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  const chip = (ativo: boolean) => `${botao} ${ativo ? "border-blue-600 bg-blue-600 text-white" : ""}`;
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><ClipboardCheck className="h-5 w-5 text-blue-600" />Colar limpo</h1>
        <button type="button" className={botao} onClick={() => void colarDaArea()}><ClipboardPaste className="h-4 w-4" />Colar aqui</button>
      </div>
      <p className="text-xs text-slate-500">Cole o texto de um PDF, e-mail ou site e copie sem a sujeira: espaços a mais, linhas cortadas, aspas curvas. Nada sai do aparelho.</p>
      <div className="grid gap-3 lg:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
          Texto colado
          <textarea value={bruto} onPaste={aoColar} onChange={e => { setBruto(e.target.value.slice(0, 200_000)); if (!e.target.value) setHtml(""); }} rows={12} placeholder="Ctrl+V aqui"
            className="rounded-xl border border-slate-200 p-2 font-normal" />
        </label>
        <div className="flex flex-col gap-1 text-xs font-bold text-slate-700">
          Como vai sair
          <pre className="min-h-[12rem] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-2 font-sans font-normal text-slate-800">{limpo}</pre>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={`${botao} border-blue-600 bg-blue-600 text-white`} disabled={!limpo} onClick={() => void copiar(limpo)}><Copy className="h-4 w-4" />Copiar limpo</button>
            <button type="button" className={botao} disabled={!html} title={html ? "" : "Aparece quando o texto colado veio formatado"} onClick={() => void copiar(bruto, html)}><Type className="h-4 w-4" />Copiar formatado</button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
        {QUEBRAS.map(q => <button key={q.id} type="button" aria-pressed={opcoes.quebras === q.id} className={chip(opcoes.quebras === q.id)} onClick={() => setOpcoes(o => ({ ...o, quebras: q.id }))}>{q.rotulo}</button>)}
        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden />
        {CAIXAS.map(c => <button key={c.id} type="button" aria-pressed={opcoes.caixa === c.id} className={chip(opcoes.caixa === c.id)} onClick={() => setOpcoes(o => ({ ...o, caixa: c.id }))}>{c.rotulo}</button>)}
        <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden />
        <label className="flex items-center gap-1"><input type="checkbox" checked={opcoes.espacos} onChange={e => setOpcoes(o => ({ ...o, espacos: e.target.checked }))} />Tirar espaços a mais</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={opcoes.aspas} onChange={e => setOpcoes(o => ({ ...o, aspas: e.target.checked }))} />Aspas e travessões simples</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={usarAtalhos} onChange={e => setUsarAtalhos(e.target.checked)} />Trocar atalhos</label>
      </div>
      <AtalhoColarLimpo opcoes={opcoes} />
      {aviso && <p role="status" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      <section className="rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
        <h2 className="text-sm font-bold text-slate-700">Atalhos de texto ({atalhos.length})</h2>
        <p className="mt-1 text-slate-500">Escreva o atalho no texto colado (por exemplo ;end) e ele vira o texto guardado. Um clique copia o texto do atalho. Ficam só neste aparelho.</p>
        <form className="mt-2 flex flex-wrap items-start gap-1.5" onSubmit={e => { e.preventDefault(); guardar(); }}>
          <input value={novo.atalho} onChange={e => setNovo(n => ({ ...n, atalho: e.target.value.slice(0, 20) }))} aria-label="Atalho" className="w-24 rounded-lg border border-slate-200 px-2 py-1 font-mono" />
          <textarea value={novo.texto} onChange={e => setNovo(n => ({ ...n, texto: e.target.value.slice(0, LIMITE_TEXTO) }))} rows={2} placeholder="Texto que o atalho vira, como o endereço da obra ou uma resposta padrão" aria-label="Texto do atalho" className="min-w-[14rem] flex-1 rounded-lg border border-slate-200 px-2 py-1" />
          <button type="submit" className={botao}><Plus className="h-4 w-4" />Guardar</button>
        </form>
        <ul className="mt-2 flex flex-col gap-1">
          {atalhos.map(a => (
            <li key={a.atalho} className="flex items-center gap-2">
              <button type="button" className="font-mono font-bold text-blue-700" onClick={() => void copiar(a.texto)} title="Copiar o texto">{a.atalho}</button>
              <span className="truncate text-slate-600">{a.texto}</span>
              <button type="button" className="ml-auto text-slate-400 hover:text-red-600" aria-label={`Apagar o atalho ${a.atalho}`} onClick={() => setAtalhos(l => l.filter(x => x !== a))}><Trash2 className="h-3.5 w-3.5" /></button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
