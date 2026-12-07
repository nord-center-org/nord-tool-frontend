import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function SessaoAtivaConfig() {
  const { semInatividade, definirSemInatividade } = useAuth();
  const [alterando, setAlterando] = useState(false);
  const [erro, setErro] = useState("");

  async function alternar(valor: boolean) {
    setAlterando(true);
    setErro("");
    try {
      await definirSemInatividade(valor);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível alterar esta opção. Tente de novo.");
    } finally {
      setAlterando(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 p-5 shadow-sm" aria-labelledby="config-sessao-ativa">
      <div className="flex flex-wrap items-start gap-4">
        <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700"><ShieldCheck className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1">
          <h3 id="config-sessao-ativa" className="text-lg font-bold text-slate-800">Manter esta sessão ativa</h3>
          <p id="config-sessao-descricao" className="mt-1 text-sm text-slate-600">
            Só para administradores. Esta aba continua conectada sem uso enquanto o navegador estiver ativo.
            A sessão ainda expira no prazo de segurança; sair, trocar a senha ou perder o acesso também interrompe o recurso.
          </p>
          <label className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
            <input type="checkbox" checked={semInatividade} disabled={alterando} aria-describedby="config-sessao-descricao"
              onChange={e => void alternar(e.currentTarget.checked)} />
            Não sair por inatividade nesta aba
          </label>
          {alterando && <p role="status" className="mt-2 text-sm text-slate-500">Atualizando…</p>}
          {erro && <p role="alert" className="mt-2 text-sm text-red-700">{erro}</p>}
        </div>
      </div>
    </section>
  );
}
