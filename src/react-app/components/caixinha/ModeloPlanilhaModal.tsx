import { useEffect, useMemo, useState } from "react";
import JSZip from "jszip";
import * as XLSX from "xlsx";
import { FileSpreadsheet, Loader2, Trash2, Upload, Wand2 } from "lucide-react";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import {
  CAMPOS_MODELO, CELULAS_AVULSAS, abasDoModelo, indiceColuna, letraColuna, sugerirConfig, validarConfig,
  type CelulaAvulsa, type ConfigModelo,
} from "@/react-app/utils/planilhaModelo";
import type { ModeloSalvo } from "@/react-app/utils/caixinhaModeloLocal";

const MAX_BYTES = 10 * 1024 * 1024;
const LINHAS_PREVIA = 30;
const classeInput = "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

interface Props {
  atual: ModeloSalvo | null;
  onSalvar: (m: ModeloSalvo) => Promise<void>;
  onRemover: () => Promise<void>;
  onFechar: () => void;
}

const CONFIG_VAZIA: ConfigModelo = { aba: "", linhaInicial: 2, linhaFinal: null, colunas: {}, celulas: {} };

/** Caixinha v2: enviar o Excel modelo da empresa e marcar onde entra cada dado. */
export default function ModeloPlanilhaModal({ atual, onSalvar, onRemover, onFechar }: Props) {
  const [arquivo, setArquivo] = useState<{ nome: string; blob: Blob } | null>(atual ? { nome: atual.nome, blob: atual.arquivo } : null);
  const [config, setConfig] = useState<ConfigModelo>(atual?.config ?? CONFIG_VAZIA);
  const [abas, setAbas] = useState<string[]>([]);
  const [livro, setLivro] = useState<XLSX.WorkBook | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (!arquivo) return;
    let vivo = true;
    (async () => {
      try {
        const dados = await arquivo.blob.arrayBuffer();
        const nomes = (await abasDoModelo(await JSZip.loadAsync(dados))).map(a => a.nome);
        const wb = XLSX.read(dados, { type: "array", sheetRows: LINHAS_PREVIA });
        if (!vivo) return;
        setAbas(nomes);
        setLivro(wb);
        setConfig(c => (c.aba && nomes.includes(c.aba) ? c : { ...c, aba: nomes[0] ?? "" }));
      } catch {
        if (vivo) { setErro("Não consegui abrir este arquivo. Envie um Excel .xlsx (o .xls antigo não serve)."); setArquivo(null); }
      }
    })();
    return () => { vivo = false; };
  }, [arquivo]);

  const matriz = useMemo<unknown[][]>(() => {
    const aba = livro && config.aba ? livro.Sheets[config.aba] : null;
    return aba ? XLSX.utils.sheet_to_json<unknown[]>(aba, { header: 1, blankrows: true, defval: "", raw: false }) : [];
  }, [livro, config.aba]);

  const ultimaColuna = Math.max(
    6,
    ...matriz.map(l => l.length),
    ...Object.values(config.colunas).filter(Boolean).map(l => indiceColuna(l!)),
  );
  const letras = Array.from({ length: Math.min(ultimaColuna + 2, 40) }, (_, i) => letraColuna(i + 1));
  const erros = arquivo ? validarConfig(config) : [];

  const escolher = (f: File | undefined) => {
    setErro(null);
    if (!f) return;
    if (!/\.xlsx$/i.test(f.name)) { setErro("Envie a planilha em .xlsx."); return; }
    if (f.size > MAX_BYTES) { setErro("A planilha deve ter no máximo 10 MB."); return; }
    setConfig(CONFIG_VAZIA);
    setArquivo({ nome: f.name, blob: f });
  };

  const sugerir = () => {
    const s = sugerirConfig(matriz);
    if (s) setConfig(c => ({ ...c, ...s })); else setErro("Não achei um cabeçalho com Data, Descrição ou Valor. Marque as colunas abaixo.");
  };
  useEffect(() => {
    if (matriz.length && Object.keys(config.colunas).length === 0) {
      const s = sugerirConfig(matriz);
      if (s) setConfig(c => ({ ...c, ...s }));
    }
  }, [matriz]); // eslint-disable-line react-hooks/exhaustive-deps

  const colunaDe = (letra: string) => CAMPOS_MODELO.find(c => config.colunas[c.id] === letra);
  const avulsaEm = (ref: string) => CELULAS_AVULSAS.find(a => config.celulas[a.id]?.toUpperCase() === ref);

  const salvar = async () => {
    if (!arquivo || erros.length) return;
    setOcupado(true);
    try {
      await onSalvar({ nome: arquivo.nome, arquivo: arquivo.blob, config, salvoEm: Date.now() });
      onFechar();
    } catch {
      setErro("Não foi possível guardar o modelo neste aparelho.");
    } finally {
      setOcupado(false);
    }
  };

  const remover = async () => {
    if (!window.confirm("Remover a planilha modelo deste aparelho?")) return;
    await onRemover();
    onFechar();
  };

  return (
    <ModalBase titulo="Planilha modelo" onFechar={onFechar} largura="max-w-4xl">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Envie o Excel que a empresa pede e marque onde entra cada dado. Na exportação, o NordTool devolve esse mesmo arquivo
          preenchido com os lançamentos da lista, com a formatação e as fórmulas do modelo. O modelo fica guardado neste aparelho.
        </p>
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50">
          <Upload className="h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{arquivo ? <><strong>{arquivo.nome}</strong> · trocar arquivo</> : "Escolher a planilha modelo (.xlsx)"}</span>
          <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only"
            aria-label="Arquivo da planilha modelo" onChange={e => { escolher(e.target.files?.[0]); e.target.value = ""; }} />
        </label>

        {arquivo && abas.length > 0 && (
          <>
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Aba
                <select value={config.aba} onChange={e => setConfig(c => ({ ...c, aba: e.target.value }))} className={`${classeInput} mt-1`}>
                  {abas.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">Primeira linha dos lançamentos
                <input type="number" min={1} value={config.linhaInicial} onChange={e => setConfig(c => ({ ...c, linhaInicial: Number(e.target.value) }))} className={`${classeInput} mt-1`} />
              </label>
              <label className="text-xs font-semibold text-slate-600">Última linha (opcional)
                <input type="number" min={1} value={config.linhaFinal ?? ""} placeholder="sem limite"
                  onChange={e => setConfig(c => ({ ...c, linhaFinal: e.target.value === "" ? null : Number(e.target.value) }))} className={`${classeInput} mt-1`} />
              </label>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-800">Coluna de cada dado</h3>
                <button type="button" onClick={sugerir} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50">
                  <Wand2 className="h-3.5 w-3.5" /> Achar pelo cabeçalho
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {CAMPOS_MODELO.map(c => (
                  <label key={c.id} className="text-xs font-semibold text-slate-600">{c.rotulo}
                    <select value={config.colunas[c.id] ?? ""} aria-label={`Coluna de ${c.rotulo}`}
                      onChange={e => setConfig(x => ({ ...x, colunas: { ...x.colunas, [c.id]: e.target.value || undefined } }))} className={`${classeInput} mt-1`}>
                      <option value="">Não vai na planilha</option>
                      {letras.map(l => <option key={l} value={l}>Coluna {l}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-800">Células do cabeçalho (opcional)</h3>
              <div className="grid gap-2 sm:grid-cols-3">
                {CELULAS_AVULSAS.map(a => (
                  <label key={a.id} className="text-xs font-semibold text-slate-600">{a.rotulo}
                    <input value={config.celulas[a.id] ?? ""} placeholder="ex.: B2" maxLength={8} aria-label={`Célula de ${a.rotulo}`}
                      onChange={e => setConfig(x => ({ ...x, celulas: { ...x.celulas, [a.id as CelulaAvulsa]: e.target.value.toUpperCase().trim() || undefined } }))}
                      className={`${classeInput} mt-1 uppercase`} />
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-bold text-slate-800">Prévia do modelo</h3>
              <div className="max-h-72 overflow-auto rounded-xl border border-slate-200" aria-label="Prévia do modelo">
                <table className="border-collapse text-[11px]">
                  <thead>
                    <tr>
                      <th className="sticky left-0 top-0 z-20 bg-slate-100 px-2 py-1" />
                      {letras.map(l => {
                        const campo = colunaDe(l);
                        return <th key={l} className={`sticky top-0 z-10 min-w-[84px] px-2 py-1 text-left font-semibold ${campo ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>{l}{campo ? ` · ${campo.rotulo.split(" ")[0]}` : ""}</th>;
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: Math.max(matriz.length, config.linhaInicial + 2) }, (_, i) => i + 1).slice(0, LINHAS_PREVIA).map(n => {
                      const dentro = n >= config.linhaInicial && (config.linhaFinal == null || n <= config.linhaFinal);
                      return (
                        <tr key={n}>
                          <th className="sticky left-0 z-10 bg-slate-100 px-2 py-1 text-right font-normal text-slate-500">{n}</th>
                          {letras.map((l, j) => {
                            const ref = `${l}${n}`;
                            const marcada = (dentro && colunaDe(l)) || avulsaEm(ref);
                            return (
                              <td key={ref} title={ref} className={`max-w-[160px] truncate border border-slate-100 px-2 py-1 ${marcada ? "bg-blue-50 text-blue-900" : "text-slate-700"}`}>
                                {String(matriz[n - 1]?.[j] ?? "") || (avulsaEm(ref) ? `‹${avulsaEm(ref)!.rotulo}›` : n === config.linhaInicial && colunaDe(l) ? `‹${colunaDe(l)!.rotulo.split(" ")[0]}›` : "")}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-1 text-xs text-slate-500">Em azul, onde os dados vão entrar. Células com fórmula no modelo não são apagadas.</p>
            </div>

            {erros.length > 0 && <ul className="list-disc space-y-0.5 pl-5 text-xs text-amber-700">{erros.map(e => <li key={e}>{e}</li>)}</ul>}
          </>
        )}
        {arquivo && abas.length === 0 && !erro && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Lendo a planilha…</p>}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {atual ? (
            <button type="button" onClick={() => void remover()} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
              <Trash2 className="h-4 w-4" /> Remover modelo
            </button>
          ) : <span />}
          <div className="flex gap-2">
            <button type="button" onClick={onFechar} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">Cancelar</button>
            <button type="button" onClick={() => void salvar()} disabled={!arquivo || erros.length > 0 || ocupado}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
              {ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />} Guardar modelo
            </button>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}

