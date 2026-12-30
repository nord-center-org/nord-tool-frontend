import { Component, type ReactNode } from "react";

import { correlacaoDaFalha, reportarErro } from "../services/telemetriaErros";
import { ehFalhaDeCarregamento } from "../utils/falhaCarregamento";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Muda quando a rota muda: limpa o erro para a próxima tela poder abrir. */
  resetKey?: string;
}

interface ErrorBoundaryState {
  erro: Error | null;
}

/** Evita a tela branca: um erro de renderização numa página vira uma mensagem com "Tentar novamente". */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { erro: null };

  static getDerivedStateFromError(erro: Error): ErrorBoundaryState {
    return { erro };
  }

  componentDidCatch(erro: Error) {
    reportarErro(erro, "renderizacao");
  }

  componentDidUpdate(anterior: ErrorBoundaryProps) {
    if (this.state.erro && anterior.resetKey !== this.props.resetKey) this.setState({ erro: null });
  }

  render() {
    if (!this.state.erro) return this.props.children;
    const codigo = correlacaoDaFalha(this.state.erro);
    // Pedaço que não chegou: tentar de novo repete o erro, então só oferece recarregar (sem recarregar sozinho, para não entrar em laço).
    if (ehFalhaDeCarregamento(this.state.erro)) return (
      <div role="alert" className="mx-auto mt-16 max-w-md rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">Não foi possível abrir esta tela</h2>
        <p className="mt-1 text-sm text-slate-500">A conexão caiu ou saiu uma versão nova do NordTool. Recarregue a página para continuar.</p>
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={() => window.location.reload()} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">Recarregar a página</button>
        </div>
      </div>
    );
    return (
      <div role="alert" className="mx-auto mt-16 max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">Algo deu errado nesta tela</h2>
        <p className="mt-1 text-sm text-slate-500">Tente novamente ou recarregue a página.</p>
        {codigo && <p className="mt-2 break-all text-sm text-slate-600">Código: {codigo}</p>}
        <div className="mt-4 flex justify-center gap-2">
          <button type="button" onClick={() => this.setState({ erro: null })} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">Tentar novamente</button>
          <button type="button" onClick={() => window.location.reload()} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">Recarregar a página</button>
        </div>
      </div>
    );
  }
}
