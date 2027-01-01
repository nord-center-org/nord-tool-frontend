import { useEffect, useRef, useState } from "react";
import { Copy, Disc3, Download, FileCheck2, FolderOpen, Trash2, X } from "lucide-react";

import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import { tabelaEmPdf, type Coluna } from "@/react-app/utils/tabelaExportar";
import {
  calcularSha256, catalogoEmCsv, conferir, guardarCatalogo, guardarItem, lerCatalogo, lerSomas, normalizarSoma, repetidas, somaPara,
  tamanho, tipoDaSoma, type Conferencia, type ItemIso,
} from "@/react-app/utils/catalogoIso";

const COLUNAS: Coluna[] = [
  { titulo: "Nome", peso: 2.2 }, { titulo: "Tamanho", peso: 0.8 }, { titulo: "SHA-256", peso: 3.6 }, { titulo: "Resultado", peso: 1 }, { titulo: "Conferido em", tipo: "data", peso: 1 }, { titulo: "Nota", peso: 1.6 },
];
const linhasDoCatalogo = (lista: ItemIso[]) => lista.map(i => [i.nome, tamanho(i.bytes), i.sha256, SELO[conferir(i)].texto, new Date(i.conferidoEm), i.nota]);

const SELO: Record<Conferencia, { texto: string; cor: string }> = {
  confere: { texto: "Confere", cor: "bg-emerald-50 text-emerald-700" },
  diferente: { texto: "Diferente", cor: "bg-red-50 text-red-700" },
  "sem-soma": { texto: "Sem soma esperada", cor: "bg-slate-100 text-slate-600" },
};

/** Catálogo de ISOs (SPEC-40 E102): confere o SHA-256 das imagens do aparelho com a soma publicada. Só lê os arquivos. */
export default function FerramentaCatalogoIso() {
  const entradaIso = useRef<HTMLInputElement>(null);
  const entradaSomas = useRef<HTMLInputElement>(null);
  const [lista, setLista] = useState<ItemIso[]>(() => lerCatalogo(localStorage));
  const [somas, setSomas] = useState<Map<string, string>>(new Map());
  const [colada, setColada] = useState("");
  const [andamento, setAndamento] = useState<{ nome: string; fracao: number; fila: number } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const cancelar = useRef<AbortController | null>(null);

  useEffect(() => guardarCatalogo(localStorage, lista), [lista]);
  useEffect(() => () => cancelar.current?.abort(), []);

  const somaColada = normalizarSoma(colada);
  const tipoColado = colada.trim() ? tipoDaSoma(colada) : null;

  const conferirArquivos = async (arquivos: File[]) => {
    if (!arquivos.length || andamento) return;
    setAviso(null);
    const controle = new AbortController();
    cancelar.current = controle;
    try {
      for (let i = 0; i < arquivos.length; i++) {
        const f = arquivos[i];
        setAndamento({ nome: f.name, fracao: 0, fila: arquivos.length - i - 1 });
        const sha256 = await calcularSha256(f, fracao => setAndamento(a => a && { ...a, fracao }), controle.signal);
        const anterior = lista.find(x => x.nome === f.name && x.bytes === f.size);
        const esperado = (arquivos.length === 1 ? somaColada : null) ?? somaPara(f.name, somas) ?? anterior?.esperado ?? null;
        setLista(l => guardarItem(l, { nome: f.name, bytes: f.size, sha256, esperado, conferidoEm: new Date().toISOString(), nota: anterior?.nota ?? "" }));
      }
      if (arquivos.length === 1 && somaColada) setColada("");
    } catch (e) {
      setAviso(e instanceof DOMException && e.name === "AbortError" ? "Conferência cancelada. O que já terminou ficou no catálogo." : "Não consegui ler o arquivo. Veja se ele ainda está no lugar e tente de novo.");
    } finally {
      setAndamento(null); cancelar.current = null;
    }
  };

  const abrirSomas = async (f: File) => {
    const lidas = lerSomas(await f.slice(0, 1024 * 1024).text());
    setSomas(lidas);
    setAviso(lidas.size ? null : "Esse arquivo não tem nenhuma soma SHA-256 que eu reconheça.");
    if (lidas.size) setLista(l => l.map(i => ({ ...i, esperado: somaPara(i.nome, lidas) ?? i.esperado })));
  };

  const mudar = (alvo: ItemIso, parte: Partial<ItemIso>) => setLista(l => l.map(i => (i === alvo ? { ...i, ...parte } : i)));
  const copiar = (texto: string) => { void navigator.clipboard?.writeText(texto).catch(() => setAviso("Não consegui copiar. Selecione a soma e copie à mão.")); };
  const grupos = repetidas(lista);
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Disc3 className="h-5 w-5 text-blue-600" />Catálogo de ISOs</h1>
        <input ref={entradaIso} type="file" multiple accept=".iso,.img,.wim,.esd,.vhd,.vhdx" className="hidden" onChange={e => { const fs = [...(e.target.files ?? [])]; e.target.value = ""; void conferirArquivos(fs); }} />
        <input ref={entradaSomas} type="file" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void abrirSomas(f); }} />
        <button type="button" className={botao} disabled={!!andamento} onClick={() => entradaSomas.current?.click()}><FileCheck2 className="h-4 w-4" />Arquivo de somas</button>
        <button type="button" disabled={!!andamento} onClick={() => entradaIso.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-40">
          <FolderOpen className="h-4 w-4" />Conferir ISOs
        </button>
      </div>
      <p className="text-xs text-slate-500">Confere se a imagem baixada é igual à que o site publicou, pelo SHA-256. Os arquivos só são lidos aqui: nada é enviado, movido ou apagado.</p>

      <label className="flex flex-col gap-1 text-xs font-bold text-slate-700">
        Soma esperada para a próxima ISO (opcional)
        <input value={colada} onChange={e => setColada(e.target.value.slice(0, 200))} placeholder="Cole o SHA-256 que o site de origem mostra" className="rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-xs font-normal" />
      </label>
      {tipoColado && tipoColado !== "sha256" && <p className="text-xs text-amber-700">Isso parece um {tipoColado.toUpperCase()}. O catálogo confere só SHA-256; procure essa soma no site de origem.</p>}
      {colada.trim() && !tipoColado && <p className="text-xs text-amber-700">Isso não parece uma soma. O SHA-256 tem 64 letras e números.</p>}
      {somas.size > 0 && <p className="text-xs text-slate-500">Arquivo de somas lido: {somas.size} {somas.size === 1 ? "soma" : "somas"}, usadas pelo nome da ISO.</p>}

      {andamento && (
        <div role="status" className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
          <div className="flex items-center gap-2">
            <span className="truncate font-bold text-slate-700">Lendo {andamento.nome}</span>
            <span className="ml-auto text-slate-500">{Math.round(andamento.fracao * 100)}%{andamento.fila ? `, mais ${andamento.fila} na fila` : ""}</span>
            <button type="button" className={botao} onClick={() => cancelar.current?.abort()}><X className="h-4 w-4" />Cancelar</button>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-blue-600" style={{ width: `${andamento.fracao * 100}%` }} /></div>
        </div>
      )}
      {aviso && <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      {grupos.length > 0 && (
        <p className="rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-800">
          A mesma imagem aparece com nomes diferentes: {grupos.map(g => g.map(i => i.nome).join(" = ")).join("; ")}.
        </p>
      )}

      {lista.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">Nenhuma ISO conferida ainda. Escolha uma ou mais em Conferir ISOs.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {lista.map(i => {
            const selo = SELO[conferir(i)];
            return (
              <li key={`${i.nome}:${i.bytes}:${i.esperado ?? ""}`} className="flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-800">{i.nome}</span>
                  <span className="text-slate-500">{tamanho(i.bytes)}</span>
                  <span className={`rounded-full px-2 py-0.5 font-bold ${selo.cor}`}>{selo.texto}</span>
                  <span className="ml-auto text-slate-400">{new Date(i.conferidoEm).toLocaleString("pt-BR")}</span>
                  <button type="button" className="text-slate-400 hover:text-red-600" aria-label={`Tirar ${i.nome} do catálogo`} title="Tira só do catálogo; o arquivo fica onde está" onClick={() => setLista(l => l.filter(x => x !== i))}><Trash2 className="h-4 w-4" /></button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-slate-500">SHA-256</span>
                  <code className="truncate font-mono text-slate-700">{i.sha256}</code>
                  <button type="button" className="text-slate-400 hover:text-blue-600" aria-label={`Copiar a soma de ${i.nome}`} onClick={() => copiar(i.sha256)}><Copy className="h-3.5 w-3.5" /></button>
                </div>
                <label className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-slate-500">Esperada</span>
                  <input defaultValue={i.esperado ?? ""} placeholder="Cole a soma do site de origem" className="w-full rounded-lg border border-slate-200 px-2 py-1 font-mono"
                    onBlur={e => { const v = e.target.value.trim(); if (!v) mudar(i, { esperado: null }); else if (normalizarSoma(v)) mudar(i, { esperado: normalizarSoma(v) }); else setAviso(`A soma esperada de ${i.nome} não é um SHA-256.`); }} />
                </label>
                <label className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-slate-500">Nota</span>
                  <input defaultValue={i.nota} onBlur={e => mudar(i, { nota: e.target.value.slice(0, 120) })} placeholder="De onde veio, para que serve" className="w-full rounded-lg border border-slate-200 px-2 py-1" />
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {lista.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={botao} onClick={() => void tabelaEmPdf("Catálogo de ISOs", "", COLUNAS, linhasDoCatalogo(lista)).then(b => baixarArquivo(new File([b as Uint8Array<ArrayBuffer>], "catalogo-isos.pdf", { type: "application/pdf" })))}>
            <Download className="h-4 w-4" />Baixar PDF
          </button>
          <button type="button" className={botao} onClick={() => void import("@/react-app/utils/tabelaXlsx").then(m => baixarArquivo(new File([m.tabelaEmXlsx("ISOs", "Catálogo de ISOs", COLUNAS, linhasDoCatalogo(lista))], "catalogo-isos.xlsx", { type: m.XLSX_MIME })))}>
            <Download className="h-4 w-4" />Baixar planilha (XLSX)
          </button>
          <button type="button" className={botao} onClick={() => baixarArquivo(new File([catalogoEmCsv(lista)], "catalogo-isos.csv", { type: "text/csv" }))}>
            <Download className="h-4 w-4" />Baixar CSV
          </button>
        </div>
      )}
      <p className="text-xs text-slate-400">O catálogo fica guardado só neste aparelho. Tirar do catálogo não apaga a ISO.</p>
    </div>
  );
}
