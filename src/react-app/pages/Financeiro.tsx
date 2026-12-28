import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { FileUp, Loader2, Wallet } from "lucide-react";

import type { FinanceiroCategoria, FinanceiroPessoa } from "@/shared/types";
import AnexarExtratoModal from "@/react-app/components/financeiro/AnexarExtratoModal";
import CadastrosFinanceiroModal from "@/react-app/components/financeiro/CadastrosFinanceiroModal";
import DashboardTab from "@/react-app/components/financeiro/DashboardTab";
import ExtratoTab from "@/react-app/components/financeiro/ExtratoTab";
import InvestimentosTab from "@/react-app/components/financeiro/InvestimentosTab";
import PerfilInvestidorTab from "@/react-app/components/financeiro/PerfilInvestidorTab";
import ProspeccaoTab from "@/react-app/components/financeiro/ProspeccaoTab";
import ResumoTab from "@/react-app/components/financeiro/ResumoTab";
import { ApiError } from "@/react-app/services/apiClient";
import { financeiroService } from "@/react-app/services/FinanceiroService";

type Aba = "resumo" | "dashboard" | "extrato" | "investimentos" | "perfil" | "prospeccao";

const ABAS: { id: Aba; rotulo: string }[] = [
  { id: "resumo", rotulo: "Resumo" },
  { id: "dashboard", rotulo: "Fechamento" },
  { id: "extrato", rotulo: "Extrato" },
  { id: "investimentos", rotulo: "Investimentos" },
  { id: "perfil", rotulo: "Preferências de investimento" },
  { id: "prospeccao", rotulo: "Prospecção" },
];

const FILTRO_PESSOA = "@NordTool:financeiro_filtro_pessoa";

function lerFiltroPessoa(): number {
  try {
    return Number(localStorage.getItem(FILTRO_PESSOA)) || 0;
  } catch {
    return 0;
  }
}

function gravarFiltroPessoa(id: number) {
  try { localStorage.setItem(FILTRO_PESSOA, String(id)); } catch { /* sem armazenamento: segue sem lembrar */ }
}

export default function FinanceiroPage() {
  const [params, setParams] = useSearchParams();
  const aba: Aba = ABAS.some(a => a.id === params.get("aba")) ? (params.get("aba") as Aba) : "resumo";

  const [pessoas, setPessoas] = useState<FinanceiroPessoa[]>([]);
  const [categorias, setCategorias] = useState<FinanceiroCategoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [semPermissao, setSemPermissao] = useState(false);
  const [idPessoa, setIdPessoa] = useState(lerFiltroPessoa);
  const [cadastros, setCadastros] = useState(false);
  // SPEC-39 E16: anexar é uma opção dentro do Financeiro; o endereço antigo ?aba=anexar abre a janela.
  const [anexando, setAnexando] = useState(() => params.get("aba") === "anexar");

  const carregarCadastros = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregando(true);
    try {
      const [p, c] = await Promise.all([financeiroService.pessoas(), financeiroService.categorias()]);
      setPessoas(p);
      setCategorias(c);
      setErro(null);
      setSemPermissao(false);
    } catch (e) {
      setSemPermissao(e instanceof ApiError && e.status === 403);
      setErro(e instanceof Error && e.message ? e.message : "Não foi possível carregar o Financeiro.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { void carregarCadastros(); }, [carregarCadastros]);

  // Um filtro salvo de pessoa que não existe mais (ou foi desativada) volta para "Todos".
  const pessoaValida = idPessoa === 0 || pessoas.some(p => p.idPessoa === idPessoa && p.inAtivo);
  const idPessoaEfetivo = pessoaValida ? idPessoa : 0;

  const escolherPessoa = (id: number) => { setIdPessoa(id); gravarFiltroPessoa(id); };
  const escolherAba = (nova: Aba) => setParams(nova === "resumo" ? {} : { aba: nova }, { replace: true });

  const classeChip = (ativo: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${ativo ? "bg-blue-600 text-white shadow" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`;

  return (
    <div className="min-h-screen bg-slate-50 pb-12 text-slate-900">
      <header className="mx-auto mb-4 rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <Wallet className="h-6 w-6 text-blue-600" />
            <div>
              <h1 className="text-2xl font-black tracking-tight text-blue-600">Financeiro</h1>
              <p className="text-sm text-slate-400">Quanto sobra no mês, extrato e investimentos</p>
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <button type="button" onClick={() => setAnexando(true)}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700">
            <FileUp className="h-4 w-4" aria-hidden /> Anexar extrato
          </button>
          <div role="tablist" aria-label="Seções do Financeiro" className="flex w-full gap-1 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto">
            {ABAS.map(a => (
              <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} onClick={() => escolherAba(a.id)}
                className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold sm:flex-none sm:px-4 sm:text-sm ${aba === a.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
                {a.rotulo}
              </button>
            ))}
          </div>
          </div>
        </div>
      </header>

      <main className="mx-auto space-y-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="De quem">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">De quem</span>
          <button type="button" aria-pressed={idPessoaEfetivo === 0} onClick={() => escolherPessoa(0)} className={classeChip(idPessoaEfetivo === 0)}>Todos</button>
          {pessoas.filter(p => p.inAtivo).map(p => (
            <button key={p.idPessoa} type="button" aria-pressed={idPessoaEfetivo === p.idPessoa} onClick={() => escolherPessoa(p.idPessoa)} className={classeChip(idPessoaEfetivo === p.idPessoa)}>
              {p.nmPessoa}
            </button>
          ))}
        </div>

        {carregando ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-label="Carregando" /></div>
        ) : semPermissao ? (
          <div role="alert" className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
            <h3 className="text-lg font-bold text-slate-800">Sem permissão para o Financeiro</h3>
            <p className="mt-1 text-sm text-slate-500">O Financeiro tem dados pessoais. Peça a um administrador para liberar o módulo FINANCEIRO no seu perfil.</p>
          </div>
        ) : erro ? (
          <div role="alert" className="mx-auto max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
            <h3 className="text-lg font-bold text-slate-800">Não foi possível carregar o Financeiro</h3>
            <p className="mt-1 text-sm text-slate-500">{erro}</p>
            <button type="button" onClick={() => void carregarCadastros()} className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">Tentar novamente</button>
          </div>
        ) : (
          <>
            {aba === "resumo" && (
              <ResumoTab pessoas={pessoas} categorias={categorias} idPessoa={idPessoaEfetivo}
                onGerenciarCadastros={() => setCadastros(true)} onVerExtrato={() => escolherAba("extrato")} />
            )}
            {aba === "extrato" && (
              <ExtratoTab pessoas={pessoas} categorias={categorias} idPessoa={idPessoaEfetivo} onGerenciarCadastros={() => setCadastros(true)} />
            )}
            {aba === "dashboard" && (
              <DashboardTab pessoas={pessoas} categorias={categorias} idPessoa={idPessoaEfetivo}
                onGerenciarCadastros={() => setCadastros(true)} onVerExtrato={() => escolherAba("extrato")} />
            )}
            {aba === "investimentos" && <InvestimentosTab pessoas={pessoas} idPessoa={idPessoaEfetivo} />}
            {aba === "perfil" && <PerfilInvestidorTab />}
            {aba === "prospeccao" && <ProspeccaoTab onVerPerfil={() => escolherAba("perfil")} />}
          </>
        )}
      </main>

      {anexando && !carregando && !semPermissao && !erro && (
        <AnexarExtratoModal categorias={categorias} idPessoa={idPessoaEfetivo} onAlterado={() => void carregarCadastros(true)}
          onVerExtrato={() => { setAnexando(false); escolherAba("extrato"); }}
          onFechar={() => { setAnexando(false); if (params.get("aba") === "anexar") escolherAba("resumo"); }} />
      )}

      {cadastros && (
        <CadastrosFinanceiroModal pessoas={pessoas} categorias={categorias} onAlterado={() => void carregarCadastros(true)} onFechar={() => setCadastros(false)} />
      )}
    </div>
  );
}
