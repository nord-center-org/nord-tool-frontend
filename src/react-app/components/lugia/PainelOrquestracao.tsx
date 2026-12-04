import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, apiFetch } from "@/react-app/services/apiClient";

const url = "/lugia/orquestracao";
const agentes = [
  { id: "codex", nome: "ChatGPT / Codex", papel: "Implementação e testes" },
  { id: "claude", nome: "Claude", papel: "Arquitetura e riscos" },
  { id: "gemini", nome: "Gemini", papel: "Alternativas e segunda opinião" },
  { id: "opencode", nome: "OpenCode", papel: "Testes de aceitação" },
] as const;
type Agente = typeof agentes[number]["id"];
type Etapa = { provedor: Agente; estado: string; finalidade: string; resultado?: string | null };
type Pedido = { id: string; tarefa: string; aprovado: boolean; cancelado: boolean; etapas: Etapa[] };
const estados: Record<string,string> = {
  AGUARDANDO: "Aguardando executor", EM_EXECUCAO: "Em execução", CONCLUIDA: "Concluída",
  INDISPONIVEL: "Conta ou executor indisponível", INDETERMINADA: "Sem retorno confirmado",
  FALHOU: "Falhou", CANCELADA: "Cancelada",
};
const botao = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50";
export default function PainelOrquestracao() {
  const [fila, setFila] = useState<Pedido[] | null>(null);
  const [erro, setErro] = useState("");
  const [tarefa, setTarefa] = useState("");
  const [provedores, setProvedores] = useState<Agente[]>(agentes.map(a => a.id));
  const [ocupado, setOcupado] = useState(false);
  const enviando = useRef(false);
  const atualizar = useCallback(async (signal?: AbortSignal) => {
    try {
      const lista = await apiFetch<Pedido[]>(url, { signal });
      if (!signal?.aborted) { setFila(lista ?? []); setErro(""); }
    } catch (e) {
      if (!signal?.aborted) {
        setErro(e instanceof ApiError && e.status === 404 ? "O serviço de orquestração não está habilitado neste ambiente."
          : e instanceof ApiError && e.status === 403 ? "Você precisa de permissão de administração da Lugia."
            : "Não foi possível atualizar a fila.");
      }
    }
  }, []);
  useEffect(() => {
    const ctl = new AbortController(); void atualizar(ctl.signal);
    return () => ctl.abort();
  }, [atualizar]);
  const temExecucao = fila?.some(p => p.aprovado && p.etapas.some(e => ["AGUARDANDO","EM_EXECUCAO"].includes(e.estado))) ?? false;
  useEffect(() => {
    if (!temExecucao) return;
    const ctl = new AbortController();
    let timer: number;
    const consultar = async () => {
      await atualizar(ctl.signal);
      if (!ctl.signal.aborted) timer = window.setTimeout(() => void consultar(), 12000);
    };
    timer = window.setTimeout(() => void consultar(), 12000);
    return () => { ctl.abort(); window.clearTimeout(timer); };
  }, [atualizar, temExecucao]);

  async function registrar(caminho: string, method: "POST" | "PUT", body?: object) {
    if (enviando.current) return;
    enviando.current = true; setOcupado(true); setErro("");
    try {
      const p = await apiFetch<Pedido>(url + caminho, { method, ...(body ? { body: JSON.stringify(body) } : {}) });
      setFila(f => [p, ...(f ?? []).filter(x => x.id !== p.id)]);
      if (method === "POST") setTarefa("");
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível salvar."); }
    finally { enviando.current = false; setOcupado(false); }
  }
  return <section className="min-h-0 flex-1 space-y-4 overflow-auto rounded-2xl border border-slate-200 bg-white p-4" aria-labelledby="orquestrar-titulo">
    <h2 id="orquestrar-titulo" className="text-lg font-black text-slate-800">Orquestrar na Lugia</h2>
    <p className="text-sm text-slate-600">Escreva um pedido, escolha os agentes e aprove o envio. As respostas aparecem aqui. Neste piloto os agentes analisam e sugerem, sem editar repositórios ou fazer deploy.</p>
    {erro && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{erro}</p>}
    {fila === null ? <button type="button" className={botao} onClick={() => void atualizar()}>Verificar disponibilidade</button> : <>
      <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (tarefa.trim() && provedores.length) void registrar("", "POST", { tarefa: tarefa.trim(), provedores }); }}>
        <label className="block text-sm font-bold text-slate-800" htmlFor="orquestrar-pedido">Pedido para a Lugia</label>
        <textarea id="orquestrar-pedido" className="w-full rounded-xl border border-slate-200 p-3 text-sm" value={tarefa} onChange={e => setTarefa(e.target.value)}
          placeholder="Ex.: revise a experiência de exportação no Estúdio" rows={4} maxLength={3200} required />
        <fieldset className="grid gap-2 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-bold text-slate-800">Quem vai participar</legend>
          {agentes.map(a => <label key={a.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm text-slate-800">
            <input type="checkbox" checked={provedores.includes(a.id)}
              onChange={e => setProvedores(p => e.target.checked ? [...p, a.id] : p.filter(k => k !== a.id))} />
            <span><strong>{a.nome}</strong><span className="block text-xs text-slate-500">{a.papel}</span></span>
          </label>)}
        </fieldset>
        <p className="text-xs text-slate-600">O texto aprovado vai para os serviços selecionados. Não inclua senhas, chaves ou dados de clientes.</p>
        <button type="submit" disabled={ocupado || !tarefa.trim() || !provedores.length}
          className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Preparar distribuição</button>
      </form>
      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <h3 className="font-bold text-slate-800">Fila de pedidos</h3>
        <button type="button" className={botao} onClick={() => void atualizar()}>Atualizar fila</button>
      </div>
      {fila.length === 0 && <p className="text-sm text-slate-500">Nenhum pedido ainda.</p>}
      {fila.map(p => <article key={p.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
        <p className="whitespace-pre-wrap break-words text-sm font-semibold text-slate-800">{p.tarefa}</p>
        {!p.aprovado && !p.cancelado && <button type="button" disabled={ocupado} className={botao}
          onClick={() => void registrar("/" + p.id + "/aprovar", "PUT")}>Aprovar envio aos agentes selecionados</button>}
        {!p.cancelado && p.etapas.some(e => e.estado === "AGUARDANDO") && <button type="button" disabled={ocupado} className={botao}
          onClick={() => void registrar("/" + p.id + "/cancelar", "PUT")}>Cancelar etapas ainda não enviadas</button>}
        {p.etapas.map(e => <details key={e.provedor} className="rounded-lg bg-slate-50 p-2 text-sm">
          <summary className="cursor-pointer font-medium text-slate-700">
            {agentes.find(a => a.id === e.provedor)?.nome ?? e.provedor}: {e.estado === "AGUARDANDO" && !p.aprovado ? "Aguardando seu aval" : estados[e.estado] ?? e.estado}
          </summary>
          <p className="mt-1 text-xs text-slate-600">{e.finalidade}</p>
          {e.resultado && <p className="mt-2 whitespace-pre-wrap break-words text-slate-800">{e.resultado}</p>}
        </details>)}
      </article>)}
    </>}
  </section>;
}
