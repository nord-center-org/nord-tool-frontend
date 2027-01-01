import { useRef, useState } from "react";
import { FileSpreadsheet, FolderOpen, Loader2 } from "lucide-react";

import { sanitizarHtml } from "@/react-app/components/bloco/documento";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import {
  ACEITA_OFFICE, COLUNAS_MAXIMAS, LINHAS_MAXIMAS, TAMANHO_MAXIMO, lerApresentacao, lerPlanilha, lerWord, tipoDoArquivo,
  type Aba, type Slide,
} from "@/react-app/utils/visualizadorOffice";

type Aberto =
  | { tipo: "word"; html: string }
  | { tipo: "planilha"; abas: Aba[] }
  | { tipo: "apresentacao"; slides: Slide[] };

/** Visualizador de Office (SPEC-40 E069): Word, Excel e PowerPoint abertos no próprio aparelho. Só mostra. */
export default function FerramentaVisualizadorOffice() {
  const [nome, setNome] = useState("");
  const [aberto, setAberto] = useState<Aberto | null>(null);
  const [aba, setAba] = useState(0);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const vez = useRef(0);
  const entrada = useRef<HTMLInputElement>(null);

  const abrir = async (arquivo: File) => {
    const n = ++vez.current;
    setNome(arquivo.name);
    setAberto(null);
    setAba(0);
    setErro(null);
    const tipo = tipoDoArquivo(arquivo.name);
    if (typeof tipo !== "string") { setErro(tipo.erro); return; }
    if (arquivo.size > TAMANHO_MAXIMO) { setErro(`O arquivo tem ${tamanhoLegivel(arquivo.size)}, e o visualizador abre até ${tamanhoLegivel(TAMANHO_MAXIMO)}.`); return; }
    setLendo(true);
    try {
      const dados = await arquivo.arrayBuffer();
      const lido: Aberto = tipo === "word" ? { tipo, html: sanitizarHtml(await lerWord(dados), true) }
        : tipo === "planilha" ? { tipo, abas: await lerPlanilha(dados) }
          : { tipo, slides: await lerApresentacao(dados) };
      if (n === vez.current) setAberto(lido);
    } catch (e) {
      if (n === vez.current) setErro(e instanceof Error ? e.message : "Não deu para abrir o arquivo.");
    } finally {
      if (n === vez.current) setLendo(false);
    }
  };

  const atual = aberto?.tipo === "planilha" ? aberto.abas[aba] : undefined;
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><FileSpreadsheet className="h-5 w-5 text-blue-600" />Visualizador de Office</h1>
        <input ref={entrada} type="file" accept={ACEITA_OFFICE} className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrir(f); }} />
        <button type="button" onClick={() => entrada.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
          <FolderOpen className="h-4 w-4" />Abrir arquivo
        </button>
      </div>
      <p className="text-xs text-slate-500">Word, Excel e PowerPoint abrem aqui mesmo, sem sair do aparelho. Só para ler: nada é alterado.</p>
      {nome && <p className="truncate text-sm font-bold text-slate-700">{nome}</p>}
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {lendo && <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Abrindo…</p>}

      {aberto?.tipo === "word" && (
        <article className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:list-disc"
          dangerouslySetInnerHTML={{ __html: aberto.html || "<p>O documento está vazio.</p>" }} />
      )}

      {aberto?.tipo === "planilha" && (
        <>
          {aberto.abas.length > 1 && (
            <div role="tablist" className="flex flex-wrap gap-1">
              {aberto.abas.map((a, i) => (
                <button key={a.nome} type="button" role="tab" aria-selected={i === aba} onClick={() => setAba(i)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${i === aba ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>{a.nome}</button>
              ))}
            </div>
          )}
          {atual?.cortada && <p className="text-xs text-amber-700">A aba é grande: aparecem as primeiras {LINHAS_MAXIMAS} linhas e {COLUNAS_MAXIMAS} colunas.</p>}
          {atual && !atual.linhas.length && <p className="text-sm text-slate-500">Esta aba está vazia.</p>}
          {atual && atual.linhas.length > 0 && (
            <div className="max-h-[70vh] overflow-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="min-w-full border-collapse text-xs">
                <tbody>
                  {atual.linhas.map((l, i) => (
                    <tr key={i} className={i === 0 ? "bg-slate-50 font-bold" : ""}>
                      <th className="sticky left-0 border border-slate-200 bg-slate-100 px-2 py-1 text-right font-normal text-slate-400">{i + 1}</th>
                      {l.map((c, j) => <td key={j} className="whitespace-pre-wrap border border-slate-200 px-2 py-1 align-top text-slate-700">{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {aberto?.tipo === "apresentacao" && (
        <div className="grid gap-3 md:grid-cols-2">
          <p className="text-xs text-slate-500 md:col-span-2">{aberto.slides.length} slides. Aqui aparece o texto de cada um; imagens e desenhos ficam de fora.</p>
          {aberto.slides.map(s => (
            <section key={s.numero} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-xs font-bold text-slate-400">Slide {s.numero}</h2>
              {s.paragrafos.length
                ? s.paragrafos.map((p, i) => <p key={i} className={`whitespace-pre-line ${i === 0 ? "text-base font-bold text-slate-800" : "mt-1 text-sm text-slate-600"}`}>{p}</p>)
                : <p className="text-sm text-slate-400">Sem texto neste slide.</p>}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
