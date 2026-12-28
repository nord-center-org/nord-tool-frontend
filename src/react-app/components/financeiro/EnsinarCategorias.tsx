import { useCallback, useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

import type { FinanceiroCategoria, FinanceiroSugestaoCategoria } from "@/shared/types";
import { financeiroService } from "@/react-app/services/FinanceiroService";
import { formatarMoeda } from "@/react-app/utils/casamento";

interface Props {
  categorias: FinanceiroCategoria[];
  /** Muda quando uma importação nova entra, para recarregar. */
  versao: number;
  onAlterado: () => void;
}

const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);

/**
 * SPEC-39 E05: o que ficou em "A classificar", agrupado pela descrição. Escolher a categoria uma vez move o grupo
 * e vale para as próximas importações.
 */
export default function EnsinarCategorias({ categorias, versao, onAlterado }: Props) {
  const [grupos, setGrupos] = useState<FinanceiroSugestaoCategoria[] | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setGrupos(await financeiroService.sugestoesDeCategoria());
    } catch (e) {
      setErro(mensagem(e, "Não foi possível carregar o que falta classificar."));
      setGrupos([]);
    }
  }, []);

  useEffect(() => { void carregar(); }, [carregar, versao]);

  const ensinar = async (g: FinanceiroSugestaoCategoria, idCategoria: number) => {
    if (!idCategoria) return;
    setOcupado(g.cdTipo + g.dsPadrao);
    setErro(null);
    try {
      const movidos = await financeiroService.ensinarCategoria(g.dsPadrao, g.cdTipo, idCategoria);
      setAviso(`${movidos} lançamento(s) movido(s). As próximas importações já vêm nessa categoria.`);
      onAlterado();
      await carregar();
    } catch (e) {
      setErro(mensagem(e, "Não foi possível salvar a categoria."));
    } finally {
      setOcupado(null);
    }
  };

  if (!grupos || grupos.length === 0) return aviso ? <p role="status" className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{aviso}</p> : null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-slate-500">
        <Sparkles className="h-4 w-4 text-blue-600" aria-hidden /> Ensinar categorias
      </h3>
      <p className="mt-1 text-sm text-slate-500">Escolha a categoria uma vez: o NordTool lembra nas próximas importações.</p>
      {aviso && <p role="status" className="mt-3 rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{aviso}</p>}
      {erro && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{erro}</p>}
      <ul className="mt-2 divide-y divide-slate-100">
        {grupos.map(g => {
          const chave = g.cdTipo + g.dsPadrao;
          const opcoes = categorias.filter(c => c.cdTipo === g.cdTipo && c.inAtivo && c.nmCategoria.toLowerCase() !== "a classificar");
          return (
            <li key={chave} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-700">{g.dsExemplo}</p>
                <p className="text-xs text-slate-500">
                  {g.cdTipo === "ENTRADA" ? "Entrada" : "Saída"} · {g.qtLancamentos}× · {formatarMoeda(g.vlTotal)}
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-500">
                <span className="sr-only">Categoria para {g.dsExemplo}</span>
                {ocupado === chave && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                <select defaultValue="" disabled={ocupado !== null} onChange={e => void ensinar(g, Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700">
                  <option value="" disabled>Escolher categoria</option>
                  {opcoes.map(c => <option key={c.idCategoria} value={c.idCategoria}>{c.nmCategoria}</option>)}
                </select>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
