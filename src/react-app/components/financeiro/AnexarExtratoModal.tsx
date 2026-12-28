import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Check, FileUp, Loader2, RotateCcw, ShieldCheck } from "lucide-react";

import type { FinanceiroAchado, FinanceiroCategoria, FinanceiroImportacao } from "@/shared/types";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import EnsinarCategorias from "@/react-app/components/financeiro/EnsinarCategorias";
import { financeiroService } from "@/react-app/services/FinanceiroService";
import { formatarMoeda } from "@/react-app/utils/casamento";
import { EXTENSOES_EXTRATO, ROTULO_ACHADO, achadosEmOrdem, contasUsadas, fraseDaImportacao, podeDesfazer, problemaDoArquivo } from "@/react-app/utils/financeiroImportacao";

interface Props {
  categorias: FinanceiroCategoria[];
  /** Pessoa do filtro "De quem"; 0 = a primeira pessoa ativa. */
  idPessoa: number;
  /** Depois de importar ou desfazer: a página recarrega as categorias ("A classificar" pode ter nascido). */
  onAlterado: () => void;
  onVerExtrato: () => void;
  onFechar: () => void;
}

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);

/**
 * SPEC-39 E06 e E16: anexar o extrato basta, numa janela aberta de dentro do Financeiro. Cada movimentação é conferida
 * contra o que já está lançado; a janela mostra o que foi achado (já lançados, transferências, para revisar).
 */
export default function AnexarExtratoModal({ categorias, idPessoa, onAlterado, onVerExtrato, onFechar }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<FinanceiroImportacao | null>(null);
  const [lista, setLista] = useState<FinanceiroImportacao[] | null>(null);
  const [desfazendo, setDesfazendo] = useState<number | null>(null);
  const [versao, setVersao] = useState(0);
  const [conta, setConta] = useState("");
  const [resolvidos, setResolvidos] = useState<Record<string, string>>({});

  const carregar = useCallback(async () => {
    try {
      setLista(await financeiroService.importacoes());
    } catch (e) {
      setErro(mensagem(e, "Não foi possível carregar as importações."));
      setLista([]);
    }
  }, []);

  useEffect(() => { void carregar(); }, [carregar]);

  const enviar = async (arquivo: File | undefined) => {
    if (!arquivo || enviando) return;
    setErro(null);
    setResultado(null);
    const problema = problemaDoArquivo(arquivo.name, arquivo.size);
    if (problema) { setErro(problema); return; }
    setEnviando(true);
    try {
      const r = await financeiroService.importarExtrato(arquivo, idPessoa || undefined, conta);
      setResultado(r);
      setResolvidos({});
      setVersao(v => v + 1);
      onAlterado();
      await carregar();
    } catch (e) {
      setErro(mensagem(e, "Não foi possível importar o extrato."));
    } finally {
      setEnviando(false);
      if (entrada.current) entrada.current.value = "";
    }
  };

  const desfazer = async (i: FinanceiroImportacao) => {
    if (!window.confirm(`Desfazer esta importação? ${i.qtLancadas} lançamento(s) dela saem do Financeiro.`)) return;
    setDesfazendo(i.idImportacao);
    setErro(null);
    try {
      await financeiroService.desfazerImportacao(i.idImportacao);
      if (resultado?.idImportacao === i.idImportacao) setResultado(null);
      onAlterado();
      await carregar();
    } catch (e) {
      setErro(mensagem(e, "Não foi possível desfazer a importação."));
    } finally {
      setDesfazendo(null);
    }
  };

  const chave = (a: FinanceiroAchado) => `${a.cdAchado}-${a.idLancamento ?? a.dsLancamento}`;
  const resolver = async (a: FinanceiroAchado, acao: () => Promise<unknown>, feito: string) => {
    setErro(null);
    try {
      await acao();
      setResolvidos(r => ({ ...r, [chave(a)]: feito }));
      onAlterado();
    } catch (e) {
      setErro(mensagem(e, "Não foi possível salvar."));
    }
  };
  const sugestoes = contasUsadas(lista ?? []);

  return (
    <ModalBase titulo="Anexar extrato" onFechar={onFechar} largura="max-w-2xl">
    <div className="space-y-4">
      <section>
        <p className="text-sm text-slate-500">
          Baixe o extrato no app ou site do banco (OFX, CSV, XLSX ou PDF) e anexe aqui. Cada movimentação é conferida com o que
          já está lançado, inclusive à mão: o que já existe não se repete, e transferência entre suas contas não conta como gasto.
        </p>
        <label className="mt-3 block text-xs font-bold uppercase tracking-wider text-slate-500">
          De qual conta é este extrato?
          <input value={conta} onChange={e => setConta(e.target.value)} list="financeiro-contas" maxLength={60} placeholder="Ex.: Banco A, conta corrente"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-normal normal-case tracking-normal text-slate-700" />
          <datalist id="financeiro-contas">{sugestoes.map(c => <option key={c} value={c} />)}</datalist>
        </label>
        <label
          onDragOver={e => { e.preventDefault(); setArrastando(true); }}
          onDragLeave={() => setArrastando(false)}
          onDrop={e => { e.preventDefault(); setArrastando(false); void enviar(e.dataTransfer.files?.[0]); }}
          className={`mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${arrastando ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"}`}>
          {enviando ? <Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-hidden /> : <FileUp className="h-8 w-8 text-blue-600" aria-hidden />}
          <span className="text-sm font-bold text-slate-700">{enviando ? "Lendo o extrato…" : "Escolher o arquivo ou arrastar para cá"}</span>
          <span className="text-xs text-slate-400">OFX, CSV, XLSX ou PDF, até 5 MB</span>
          <input ref={entrada} type="file" className="sr-only" accept={EXTENSOES_EXTRATO.join(",")} disabled={enviando}
            aria-label="Arquivo do extrato" onChange={e => void enviar(e.target.files?.[0])} />
        </label>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4" aria-hidden /> O arquivo é lido e descartado: o NordTool guarda só os lançamentos.
        </p>
        {erro && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{erro}</p>}
        {resultado && (
          <div role="status" className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <p className="font-bold">{fraseDaImportacao(resultado)}</p>
            {resultado.qtAClassificar > 0 && (
              <p className="mt-1">{resultado.qtAClassificar} ficaram em "A classificar": escolha a categoria em "Ensinar categorias", logo abaixo.</p>
            )}
            <button type="button" onClick={onVerExtrato} className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
              Ver no extrato
            </button>
          </div>
        )}
        {resultado && achadosEmOrdem(resultado.achados).length > 0 && (
          <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200" aria-label="O que a conferência achou">
            {achadosEmOrdem(resultado.achados).map(a => (
              <li key={chave(a)} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{ROTULO_ACHADO[a.cdAchado]}</p>
                  <p className="text-sm font-semibold text-slate-700">{a.dtLancamento} · {a.dsLancamento} · {formatarMoeda(a.cdTipo === "ENTRADA" ? a.vlLancamento : -a.vlLancamento)}</p>
                  <p className="text-xs text-slate-500">{a.dsMotivo}</p>
                </div>
                {resolvidos[chave(a)] ? (
                  <span className="text-xs font-bold text-emerald-700">{resolvidos[chave(a)]}</span>
                ) : a.cdAchado === "REVISAR" && a.idLancamento ? (
                  <button type="button" onClick={() => void resolver(a, () => financeiroService.marcarRevisado(a.idLancamento as number), "Mantido")}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                    <Check className="h-3.5 w-3.5" aria-hidden /> Está certo
                  </button>
                ) : a.cdAchado === "TRANSFERENCIA_POSSIVEL" && a.idLancamento && a.idLancamentoPar ? (
                  <span className="flex flex-wrap gap-1">
                    <button type="button" onClick={() => void resolver(a, () => financeiroService.eTransferencia(a.idLancamento as number, a.idLancamentoPar as number), "Transferência")}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                      <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden /> É transferência
                    </button>
                    <button type="button" onClick={() => void resolver(a, () => financeiroService.marcarRevisado(a.idLancamento as number), "Mantido")}
                      className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                      <Check className="h-3.5 w-3.5" aria-hidden /> Não é
                    </button>
                  </span>
                ) : a.cdAchado === "TRANSFERENCIA" && a.idLancamento ? (
                  <button type="button" onClick={() => void resolver(a, () => financeiroService.naoETransferencia(a.idLancamento as number), "Voltou para \"A classificar\"")}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden /> Não é transferência
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {resultado?.qtRevisar ? (
          <p className="mt-2 text-xs text-slate-500">Se um lançamento para revisar for o mesmo de outro, apague-o no Extrato.</p>
        ) : null}
      </section>

      <EnsinarCategorias categorias={categorias} versao={versao} onAlterado={onAlterado} />

      <section>
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">Importações</h3>
        {lista === null ? (
          <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-blue-500" aria-label="Carregando" /></div>
        ) : lista.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">Nenhum extrato anexado ainda.</p>
        ) : (
          <ul className="mt-2 divide-y divide-slate-100">
            {lista.map(i => (
              <li key={i.idImportacao} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-bold text-slate-700">{i.nmConta ? `${i.nmConta} · ` : ""}{i.cdFormato} · {i.dhCriacao ?? ""}</p>
                  <p className="text-xs text-slate-500">{i.cdSituacao === "DESFEITA" ? "Desfeita" : fraseDaImportacao(i)}</p>
                </div>
                {podeDesfazer(i) && (
                  <button type="button" onClick={() => void desfazer(i)} disabled={desfazendo !== null}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
                    {desfazendo === i.idImportacao ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <RotateCcw className="h-3.5 w-3.5" aria-hidden />}
                    Desfazer
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
    </ModalBase>
  );
}
