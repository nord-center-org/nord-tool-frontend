import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Clock3, Eye, LockKeyhole, Radio, X } from "lucide-react";
import { useAuth } from "@/react-app/hooks/useAuth";
import { ApiError } from "@/react-app/services/apiClient";
import { drumcamAcessoCameraService as api, type AcessoCamera } from "@/react-app/services/DrumcamAcessoCameraService";
import { useAoVivo } from "./AoVivo";

const PRAZOS = [[15, "15 minutos"], [30, "30 minutos"], [60, "1 hora"], [120, "2 horas"], [480, "8 horas"]] as const;
const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const campo = "block w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white";
const botao = "min-h-10 rounded-lg border border-white/15 bg-white/5 px-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50";

function PreviaCompartilhada({ acesso, fechar }: { acesso: AcessoCamera; fechar: () => void }) {
  const [jpeg, setJpeg] = useState("");
  const [aviso, setAviso] = useState("Aguardando a imagem da câmera…");
  const { id, expiraEm } = acesso;

  useEffect(() => {
    const sessao = new AbortController();
    const milissegundos = Math.max(0, new Date(expiraEm).getTime() - Date.now());
    let proximo: ReturnType<typeof setTimeout> | undefined;
    let semQuadro: ReturnType<typeof setTimeout> | undefined;
    function parar(mensagem: string) {
      sessao.abort();
      clearTimeout(proximo);
      clearTimeout(semQuadro);
      setJpeg("");
      setAviso(mensagem);
    }
    const fim = setTimeout(() => parar("O prazo deste acesso terminou."), milissegundos);
    async function atualizar() {
      if (sessao.signal.aborted) return;
      try {
        const resposta = await api.previa(id, sessao.signal);
        if (sessao.signal.aborted) return;
        const quadro = resposta?.jpeg ?? "";
        const valido = quadro.length <= 160_000 && /^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(quadro);
        setJpeg(valido ? quadro : "");
        setAviso(valido ? "" : "Aguardando a imagem da câmera…");
        clearTimeout(semQuadro);
        semQuadro = setTimeout(() => {
          setJpeg("");
          setAviso("A conexão com a câmera foi interrompida.");
        }, 2_500);
      } catch (e) {
        if (sessao.signal.aborted) return;
        if (e instanceof ApiError && [401, 403, 404].includes(e.status)) {
          parar("O acesso terminou, foi revogado ou a câmera saiu do ar.");
          return;
        }
        setJpeg("");
        setAviso("Não foi possível carregar a imagem. Tentando de novo…");
      }
      if (!sessao.signal.aborted) proximo = setTimeout(() => { void atualizar(); }, 750);
    }
    void atualizar();
    return () => { sessao.abort(); clearTimeout(fim); clearTimeout(proximo); clearTimeout(semQuadro); };
  }, [id, expiraEm]);

  return (
    <div className="mt-3 rounded-xl border border-sky-400/25 bg-slate-950 p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="text-sm"><b>{acesso.nomeCamera}</b><p className="text-xs text-slate-300">Imagem ao vivo, sem áudio nem controle.</p></div>
        <button type="button" aria-label="Fechar prévia" onClick={fechar} className={botao}><X className="h-5 w-5" /></button>
      </div>
      {jpeg ? <img className="max-h-80 w-full rounded-lg bg-black object-contain" src={`data:image/jpeg;base64,${jpeg}`} alt={`Prévia ao vivo: ${acesso.nomeCamera}`} />
        : <p role="status" className="rounded-lg bg-white/5 p-4 text-sm text-slate-300">{aviso}</p>}
    </div>
  );
}

/** A Mesa usa o mesmo acesso somente de visualização do Monitoramento, fora do Programa. */
export function CamerasRecebidasNaMesa() {
  const [recebidas, setRecebidas] = useState<AcessoCamera[] | null>(null);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    const consulta = new AbortController();
    let proxima: ReturnType<typeof setTimeout>;
    async function atualizar() {
      try {
        const lista = await api.listar(consulta.signal);
        if (consulta.signal.aborted) return;
        const porCamera = new Map<string, AcessoCamera>();
        for (const acesso of lista ?? []) {
          if (acesso.enviado || Date.parse(acesso.expiraEm) <= Date.now()) continue;
          const chave = acesso.camera || acesso.id;
          const anterior = porCamera.get(chave);
          if (!anterior || Date.parse(anterior.expiraEm) < Date.parse(acesso.expiraEm)) porCamera.set(chave, acesso);
        }
        setRecebidas([...porCamera.values()]);
        setErro(false);
      } catch {
        if (!consulta.signal.aborted) setErro(true);
      }
      if (!consulta.signal.aborted) proxima = setTimeout(() => { void atualizar(); }, 10_000);
    }
    void atualizar();
    return () => { consulta.abort(); clearTimeout(proxima); };
  }, []);

  const assistindo = recebidas?.find(a => a.id === selecionado);
  return (
    <section aria-label="Câmeras compartilhadas" className="mt-2 space-y-2 border-t border-white/10 pt-2">
      <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
        <Eye className="h-4 w-4 text-sky-300" /> Câmeras compartilhadas
      </h4>
      {erro && <p className="text-xs text-amber-200" role="status">Não foi possível atualizar a lista. Tentando novamente.</p>}
      {!erro && !recebidas && <p className="text-xs text-slate-400">Consultando acessos.</p>}
      {!erro && recebidas?.length === 0 && <p className="text-xs text-slate-400">Ninguém compartilhou câmeras com você.</p>}
      {!!recebidas?.length && <>
        <p className="text-xs text-slate-400">Só para assistir. Não entram no Programa nem na gravação.</p>
        <ul className="space-y-1">
          {recebidas.map(a => (
            <li key={a.id}>
              <button type="button" aria-pressed={selecionado === a.id} onClick={() => setSelecionado(s => s === a.id ? null : a.id)}
                className="flex min-h-10 w-full items-center gap-2 rounded-lg border border-white/10 px-2 text-left text-xs text-slate-100 hover:bg-white/10 aria-pressed:border-sky-400/50 aria-pressed:bg-sky-500/10">
                <Radio className="h-4 w-4 shrink-0 text-sky-300" />
                <span className="min-w-0 flex-1 break-words">{a.nomeCamera}</span>
              </button>
            </li>
          ))}
        </ul>
        {assistindo && <PreviaCompartilhada key={assistindo.id} acesso={assistindo} fechar={() => setSelecionado(null)} />}
      </>}
    </section>
  );
}

export function AcessoTemporarioCameras() {
  const { cameras } = useAoVivo();
  const { pode } = useAuth();
  const podeCompartilhar = pode("REPERTORIO", "ESCRITA");
  const disponiveis = cameras.filter(c => c.previaTemporaria);
  const [aberto, setAberto] = useState(false);
  const [acessos, setAcessos] = useState<AcessoCamera[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [erro, setErro] = useState("");
  const [erroOperacao, setErroOperacao] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [camera, setCamera] = useState("");
  const [publico, setPublico] = useState<"conta" | "todos">("conta");
  const [email, setEmail] = useState("");
  const [minutos, setMinutos] = useState(30);
  const [ocupado, setOcupado] = useState(false);
  const [assistindo, setAssistindo] = useState<AcessoCamera | null>(null);
  const ultimaConsulta = useRef(0);
  const cameraValida = disponiveis.some(c => c.id === camera) ? camera : "";

  const listar = useCallback(async (signal?: AbortSignal) => {
    const consulta = ++ultimaConsulta.current;
    const atual = () => !signal?.aborted && consulta === ultimaConsulta.current;
    try {
      const lista = await api.listar(signal);
      if (atual()) { setAcessos(lista ?? []); setErro(""); }
    } catch (e) {
      if (atual()) setErro(e instanceof Error ? e.message : "Não foi possível carregar os acessos.");
    } finally {
      if (atual()) setCarregado(true);
    }
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const atualizacao = new AbortController();
    let proxima: ReturnType<typeof setTimeout>;
    async function atualizar() {
      await listar(atualizacao.signal);
      if (!atualizacao.signal.aborted && !ocupado) proxima = setTimeout(() => { void atualizar(); }, 10_000);
    }
    if (!ocupado) void atualizar();
    return () => { atualizacao.abort(); clearTimeout(proxima); };
  }, [aberto, listar, ocupado]);

  async function liberar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cameraValida || (publico === "conta" && !email.trim()) || ocupado) return;
    setOcupado(true); setErroOperacao(""); setMensagem("");
    try {
      await api.liberar(cameraValida, publico === "todos" ? { todos: true } : { todos: false, email: email.trim() }, minutos);
      setEmail("");
      setPublico("conta");
      setMensagem(publico === "todos"
        ? "Imagem liberada para todos com acesso ao Estúdio, até o prazo selecionado."
        : "Acesso liberado. A pessoa pode abrir a prévia no Monitoramento.");
      await listar();
    } catch (e) {
      setErroOperacao(e instanceof Error ? e.message : "Não foi possível liberar o acesso.");
    } finally {
      setOcupado(false);
    }
  }

  async function revogar(id: string) {
    if (ocupado) return;
    setOcupado(true); setErroOperacao(""); setMensagem("");
    try {
      await api.revogar(id);
      setMensagem("Acesso revogado.");
      await listar();
    } catch (e) {
      setErroOperacao(e instanceof Error ? e.message : "Não foi possível revogar o acesso.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <details className="rounded-xl border border-white/10 bg-slate-900/60 p-3 text-white" onToggle={e => setAberto(e.currentTarget.open)}>
      <summary className="cursor-pointer rounded text-sm font-bold">
        <LockKeyhole className="mr-2 inline h-4 w-4 text-sky-300" /> Compartilhamento de câmeras
      </summary>
      {aberto && <div className="mt-3 grid gap-3">
        <p className="text-sm text-slate-300">Escolha quem pode ver a imagem ao vivo e por quanto tempo. O acesso não inclui áudio, gravações nem controles e termina se a câmera desconectar.</p>
        {podeCompartilhar && <form onSubmit={e => { void liberar(e); }} className="grid items-end gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs font-semibold">Câmera
            <select required value={cameraValida} onChange={e => setCamera(e.target.value)} className={campo}>
              <option value="">{disponiveis.length ? "Escolha uma câmera" : "Nenhuma câmera compatível no ar"}</option>
              {disponiveis.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold">Quem pode assistir
            <select value={publico} onChange={e => setPublico(e.target.value === "todos" ? "todos" : "conta")} className={campo}>
              <option value="conta">Uma conta específica</option>
              <option value="todos">Todos com acesso ao Estúdio</option>
            </select>
          </label>
          {publico === "conta" && <label className="space-y-1 text-xs font-semibold">E-mail da conta
            <input type="email" autoComplete="off" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} className={campo} placeholder="E-mail exato no NordTool" />
          </label>}
          <label className="space-y-1 text-xs font-semibold">Prazo de acesso
            <select className={campo} value={minutos} onChange={e => setMinutos(Number(e.target.value))}>
              {PRAZOS.map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}
            </select>
          </label>
          {publico === "todos" && <p className="text-xs text-amber-200 sm:col-span-2 lg:col-span-4">Qualquer conta autorizada a abrir o Estúdio poderá ver a imagem durante o prazo selecionado. Você pode revogar esse acesso a qualquer momento.</p>}
          <button type="submit" className={botao} disabled={ocupado || !cameraValida || (publico === "conta" && !email.trim())}>Liberar imagem</button>
        </form>}
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold">Acessos enviados e recebidos</h4>
          <button type="button" className={botao} disabled={ocupado} onClick={() => { void listar(); }}>Atualizar</button>
        </div>
        {erro && <p role="alert" className="text-sm text-red-300">{erro}</p>}
        {erroOperacao && <p role="alert" className="text-sm text-red-300">{erroOperacao}</p>}
        {mensagem && <p role="status" className="text-sm text-emerald-300">{mensagem}</p>}
        {!carregado ? <p role="status" className="text-sm text-slate-300">Carregando acessos…</p>
          : !acessos.length && !erro && <p className="text-sm text-slate-300">Nenhum acesso temporário ativo.</p>}
        {acessos.length > 0 && <ul className="grid gap-2">
          {acessos.map(a => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2">
            <div className="min-w-0 text-sm">
              <b className="break-words"><Radio className="mr-1 inline h-4 w-4 text-sky-300" /> {a.nomeCamera}</b>
              <p className="break-words text-xs text-slate-300">{a.todos ? "Todos com acesso ao Estúdio" : a.enviado ? `Enviado para ${a.conta}` : "Recebido"} <Clock3 className="ml-1 inline h-3 w-3" /> Até {dataHora.format(new Date(a.expiraEm))}</p>
            </div>
            {a.enviado ? podeCompartilhar && <button type="button" className={botao} disabled={ocupado} onClick={() => { void revogar(a.id); }}>Revogar</button>
              : <button type="button" className={botao} onClick={() => setAssistindo(a)}><Eye className="mr-1 inline h-4 w-4" /> Assistir</button>}
          </li>)}
        </ul>}
        {assistindo && <PreviaCompartilhada key={assistindo.id} acesso={assistindo} fechar={() => setAssistindo(null)} />}
      </div>}
    </details>
  );
}
