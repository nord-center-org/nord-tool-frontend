import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { CheckCircle2, CircleDashed, ExternalLink, GitMerge, GitPullRequest, Loader2, MinusCircle, XCircle } from "lucide-react";
import { centralEntregasService } from "@/react-app/services/CentralEquipeService";
import {
  bloqueioMerge, CHAVE_GITHUB_PENDENTE, consumirRetornoGithub, inicioOAuthGithub, INTERVALO_ENTREGAS_MS, novosMesclados, ordenarEntregas, REPOSITORIOS_ENTREGAS, repoEntregaValido,
  resumoEntregas, rotuloCi, rotuloExecucao, tempoRelativo, urlOriginalEntrega,
  type Entregas, type ExecucaoEntrega, type JobEntrega, type RepoEntrega, type Tom,
} from "@/react-app/utils/centralEquipe/entregas";
import "./PainelEntregas.css";

function Selo({ tom, texto }: { tom: Tom; texto: string }) {
  const Icone = tom === "ok" ? CheckCircle2 : tom === "falha" ? XCircle : tom === "rodando" ? Loader2 : MinusCircle;
  return <span className="ce-tom" data-tom={tom}><Icone size={14} aria-hidden="true" className={tom === "rodando" ? "ce-girando" : ""} />{texto}</span>;
}

function LinkOriginal({ url, children }: { url: string | null; children: ReactNode }) {
  const href = urlOriginalEntrega(url);
  return href
    ? <a href={href} target="_blank" rel="noopener noreferrer" className="ce-link">{children}<ExternalLink size={12} aria-hidden="true" /></a>
    : <>{children}</>;
}

/** A próxima leitura começa somente depois de a anterior terminar. Não reinicia
 * a seleção nem apaga a última leitura por problemas temporários de rede. */
function useConsulta<T>(chave: string | null, consultar: (signal: AbortSignal) => Promise<T>, mensagem: string) {
  const [resultado, setResultado] = useState<{ chave: string; dados: T } | null>(null);
  const [falha, setFalha] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const atualizar = useRef<() => void>(() => {});
  useEffect(() => {
    if (!chave) return;
    let vivo = true;
    let pendente = false;
    let repetirJa = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let abort: AbortController | undefined;
    const buscar = async () => {
      if (pendente || document.hidden) return;
      clearTimeout(timer);
      pendente = true;
      setCarregando(true);
      abort = new AbortController();
      try {
        const dados = await consultar(abort.signal);
        if (vivo) { setResultado({ chave, dados }); setFalha(null); }
      } catch {
        if (vivo && !abort.signal.aborted) setFalha(chave);
      } finally {
        pendente = false;
        if (vivo) {
          setCarregando(false);
          timer = setTimeout(buscar, repetirJa ? 0 : INTERVALO_ENTREGAS_MS);
          repetirJa = false;
        }
      }
    };
    const novaLeitura = () => { if (pendente) repetirJa = true; else void buscar(); };
    atualizar.current = novaLeitura;
    const visivel = () => { if (!document.hidden) void buscar(); };
    document.addEventListener("visibilitychange", visivel);
    void buscar();
    return () => {
      vivo = false;
      clearTimeout(timer);
      abort?.abort();
      atualizar.current = () => {};
      document.removeEventListener("visibilitychange", visivel);
    };
  }, [chave, consultar]);
  return { dados: resultado?.chave === chave ? resultado.dados : null, erro: falha === chave ? mensagem : null, carregando, atualizar };
}

type EscolhaMerge = { repo: RepoEntrega; numero: number; titulo: string; sha: string; destino: string };
type EscolhaRun = { repo: RepoEntrega; id: number };

function ConfirmacaoMerge({ escolha, bloqueio, ocupada, erro, cancelar, confirmar }: {
  escolha: EscolhaMerge; bloqueio: string | null; ocupada: boolean; erro: string | null;
  cancelar: () => void; confirmar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    return () => { if (el?.open) el.close(); };
  }, []);
  return <dialog ref={ref} className="ce-merge-dialog" aria-labelledby="ce-merge-titulo" onCancel={e => {
    e.preventDefault();
    if (!ocupada) cancelar();
  }}>
    <h3 id="ce-merge-titulo">Confirmar merge</h3>
    <p><strong>#{escolha.numero} {escolha.titulo}</strong></p>
    <dl>
      <div><dt>Repositório</dt><dd>{escolha.repo}</dd></div>
      <div><dt>Destino</dt><dd>{escolha.destino}</dd></div>
      <div><dt>Commit exato</dt><dd><code>{escolha.sha}</code></dd></div>
    </dl>
    <p>O GitHub confere o commit, os checks e os conflitos no momento do merge. O pipeline do destino pode iniciar automaticamente.</p>
    {bloqueio && <p role="status" className="ce-entregas-erro">{bloqueio}</p>}
    {erro && <p role="alert" className="ce-entregas-erro">{erro}</p>}
    <div className="ce-entregas-acoes">
      <button type="button" className="ce-entregas-botao" disabled={ocupada} onClick={cancelar}>Cancelar</button>
      <button type="button" className="ce-entregas-botao ce-merge-botao" disabled={ocupada || !!bloqueio} onClick={confirmar}>
        <GitMerge size={15} aria-hidden="true" /> {ocupada ? "Mesclando…" : "Mesclar PR no GitHub"}
      </button>
    </div>
  </dialog>;
}

function JobsExecucao({ repo, run }: { repo: RepoEntrega; run: ExecucaoEntrega }) {
  const consultar = useMemo(() => (signal: AbortSignal) => centralEntregasService.jobs(repo, run.id, signal), [repo, run.id]);
  const consulta = useConsulta<JobEntrega[]>(`${repo}:${run.id}`, consultar, "Não consegui carregar os jobs. Tentando novamente.");
  return <div className="ce-actions-jobs">
    {consulta.erro && <p className="ce-entregas-erro" role="status">{consulta.erro}</p>}
    {!consulta.dados && !consulta.erro && <p role="status">Carregando jobs e etapas…</p>}
    {consulta.dados?.length === 0 && <p className="ce-vazio">Nenhum job informado pelo GitHub ainda.</p>}
    {consulta.dados && consulta.dados.length > 0 && <ol aria-label="Jobs da execução">
      {consulta.dados.map(job => {
        const estado = rotuloExecucao(job.status, job.conclusao);
        return <li key={job.id}>
          <details>
            <summary><strong>{job.nome}</strong><Selo tom={estado.tom} texto={estado.texto} /></summary>
            {job.url && <p><LinkOriginal url={job.url}>Ver job no GitHub</LinkOriginal></p>}
            {job.etapas.length === 0 ? <p className="ce-vazio">Nenhuma etapa informada.</p> : <ol aria-label="Etapas">
              {job.etapas.map((etapa, i) => {
                const st = rotuloExecucao(etapa.status, etapa.conclusao);
                return <li key={i}><span>{etapa.nome}</span><Selo tom={st.tom} texto={st.texto} /></li>;
              })}
            </ol>}
          </details>
        </li>;
      })}
    </ol>}
  </div>;
}

function useConexaoGithub(atualizar: { current: () => void }) {
  const [params, setParams] = useSearchParams();
  const [operacao, setOperacao] = useState<"conectar" | "confirmar" | "desconectar" | null>(null);
  const [mensagem, setMensagem] = useState<{ erro: boolean; texto: string } | null>(null);
  const [desconectadoAgora, setDesconectadoAgora] = useState(false);
  const emCurso = useRef(false);
  const retorno = params.get("github_retorno");
  const erroRetorno = params.get("github") === "erro";

  useEffect(() => {
    if (retorno === null && !erroRetorno) return;
    const limpa = new URLSearchParams(params);
    limpa.delete("github");
    limpa.delete("github_retorno");
    limpa.set("aba", "entregas");
    setParams(limpa, { replace: true });
    if (erroRetorno) {
      try { window.sessionStorage.removeItem(CHAVE_GITHUB_PENDENTE); } catch { /* armazenamento indisponível */ }
      setMensagem({ erro: true, texto: "A conexão com o GitHub não foi concluída. Tente novamente." });
      return;
    }
    if (emCurso.current) return;
    let mesmoContexto = false;
    try {
      mesmoContexto = retorno !== null && consumirRetornoGithub(window.sessionStorage, retorno);
    } catch { /* negar se não puder verificar esta aba */ }
    if (!retorno || !mesmoContexto) {
      setMensagem({ erro: true, texto: "O retorno do GitHub não corresponde a uma conexão pendente nesta aba. Inicie outra conexão." });
      return;
    }
    emCurso.current = true;
    setOperacao("confirmar");
    centralEntregasService.confirmarGithub(retorno).then(resultado => {
      if (resultado?.githubConectado !== true) throw new Error("Conexão não confirmada");
      setMensagem({ erro: false, texto: "Conta GitHub conectada." });
    }).catch(() => {
      setMensagem({ erro: true, texto: "Não consegui confirmar a conexão com o GitHub. Inicie outra conexão." });
    }).finally(() => {
      emCurso.current = false;
      setOperacao(null);
      atualizar.current();
    });
  }, [retorno, erroRetorno, params, setParams, atualizar]);

  async function conectar() {
    if (emCurso.current) return;
    emCurso.current = true;
    setOperacao("conectar");
    setMensagem(null);
    try {
      const dados = await centralEntregasService.conectarGithub();
      const inicio = inicioOAuthGithub(dados?.url ?? "");
      if (!inicio) throw new Error("URL inválida");
      window.sessionStorage.setItem(CHAVE_GITHUB_PENDENTE, JSON.stringify({ state: inicio.state, iniciouEm: Date.now() }));
      window.location.assign(inicio.url);
    } catch {
      emCurso.current = false;
      setOperacao(null);
      setMensagem({ erro: true, texto: "Não consegui abrir a autorização oficial do GitHub. Tente novamente nesta aba." });
    }
  }

  async function desconectar() {
    if (emCurso.current) return;
    emCurso.current = true;
    setOperacao("desconectar");
    setMensagem(null);
    try {
      await centralEntregasService.desconectarGithub();
      setDesconectadoAgora(true);
      setMensagem({ erro: false, texto: "Conta GitHub desconectada do NordTool." });
    } catch {
      setMensagem({ erro: true, texto: "Não consegui desconectar a conta GitHub. Tente novamente." });
    } finally {
      emCurso.current = false;
      setOperacao(null);
      atualizar.current();
    }
  }
  return { conectar, desconectar, operacao, mensagem, desconectadoAgora };
}

function IdentidadeGithub({ dados, conexao }: { dados: Entregas; conexao: ReturnType<typeof useConexaoGithub> }) {
  const conectado = dados.githubConectado === true && !conexao.desconectadoAgora;
  if (dados.githubConexaoDisponivel !== true && !conectado && !conexao.mensagem && !conexao.operacao) return null;
  return <div className="ce-github-conta">
    <div>
      <strong>Conta GitHub</strong>
      {conectado
        ? <p>{dados.githubLogin ? <>Conectada como <strong>@{dados.githubLogin}</strong>.</> : "Conectada."}</p>
        : <p>A conexão é feita no GitHub e não altera seu login do NordTool.</p>}
      {conexao.operacao === "confirmar" && <p role="status">Confirmando conexão com o GitHub…</p>}
      {conexao.mensagem && <p role={conexao.mensagem.erro ? "alert" : "status"} className={conexao.mensagem.erro ? "ce-entregas-erro" : "ce-entregas-retorno"}>{conexao.mensagem.texto}</p>}
    </div>
    {conectado ? <button type="button" className="ce-entregas-botao" disabled={!!conexao.operacao} onClick={() => void conexao.desconectar()}>
      {conexao.operacao === "desconectar" ? "Desconectando…" : "Desconectar GitHub"}
    </button> : dados.githubConexaoDisponivel === true && <button type="button" className="ce-entregas-botao" disabled={!!conexao.operacao} onClick={() => void conexao.conectar()}>
      {conexao.operacao === "conectar" ? "Abrindo GitHub…" : "Conectar GitHub"}
    </button>}
  </div>;
}

export default function PainelEntregas() {
  const { dados, erro, atualizar, carregando } = useConsulta("entregas", centralEntregasService.entregas, "Não consegui atualizar as entregas. Tentando novamente.");
  const conexao = useConexaoGithub(atualizar);
  const mergeHabilitado = dados?.mergeHabilitado === true && !conexao.desconectadoAgora && !conexao.operacao;
  const [repo, setRepo] = useState<RepoEntrega | "todos">("todos");
  const [aba, setAba] = useState<"abertos" | "mesclados">("abertos");
  const [execucao, setExecucao] = useState<EscolhaRun | null>(null);
  const [merge, setMerge] = useState<EscolhaMerge | null>(null);
  const [erroMerge, setErroMerge] = useState<string | null>(null);
  const [ocupada, setOcupada] = useState(false);
  const [confirmados, setConfirmados] = useState<Set<string>>(() => new Set());
  const [anuncio, setAnuncio] = useState("");
  const anterior = useRef<typeof dados>(null);
  const emEnvio = useRef(false);
  useEffect(() => {
    if (!dados) return;
    const novos = novosMesclados(anterior.current, dados);
    if (novos.length) setAnuncio(`Entrou agora: ${novos.join(", ")}`);
    anterior.current = dados;
  }, [dados]);

  const vistos = dados?.repositorios.filter(r => repoEntregaValido(r.nome) && (repo === "todos" || r.nome === repo)) ?? [];
  const selecionado = merge && vistos.find(r => r.nome === merge.repo);
  const atual = merge && selecionado?.abertos.find(p => p.numero === merge.numero);
  const bloqueio = !merge ? null : !atual || atual.headSha !== merge.sha || atual.destino !== merge.destino
    ? "Este PR ou commit mudou. Feche e confira os dados atualizados."
    : bloqueioMerge(atual, mergeHabilitado, !!(erro || dados?.erro || selecionado?.erro));
  async function confirmar() {
    if (!merge || bloqueio || emEnvio.current) return;
    emEnvio.current = true;
    setOcupada(true);
    setErroMerge(null);
    try {
      const resultado = await centralEntregasService.mesclar(merge.repo, merge.numero, merge.sha);
      if (resultado?.mesclado !== true) {
        setErroMerge("O GitHub não confirmou o merge.");
        return;
      }
      setConfirmados(v => new Set([...v, `${merge.repo}:${merge.numero}:${merge.sha}`]));
      setAnuncio(`PR #${merge.numero} de ${REPOSITORIOS_ENTREGAS[merge.repo]} mesclado.`);
      setMerge(null);
    } catch (e) {
      setErroMerge(e instanceof Error ? e.message : "Não foi possível confirmar o merge.");
    } finally {
      emEnvio.current = false;
      setOcupada(false);
      atualizar.current();
    }
  }

  if (!dados) return <p role={erro ? "alert" : "status"} className="ce-entregas-vazio">{erro ?? "Carregando as entregas…"}</p>;
  if (!dados.configurado) return <section className="ce-entregas-vazio" aria-label="Entregas">
    <IdentidadeGithub dados={dados} conexao={conexao} />
    <strong>Consulta de repositórios indisponível</strong>
    <p>Para consultar PRs e Actions, o ambiente precisa de uma conexão de leitura com a organização NordTool.</p>
  </section>;
  const agora = new Date();
  const resumo = resumoEntregas({ ...dados, repositorios: vistos }, agora);
  const prs = ordenarEntregas(vistos.flatMap(r => r[aba].map(pr => ({ r, pr }))), ({ pr }) => aba === "abertos" ? pr.atualizadoEm : pr.mescladoEm);
  const runs = ordenarEntregas(vistos.flatMap(r => r.execucoes.map(run => ({ r, run }))), ({ run }) => run.atualizadoEm ?? run.iniciadoEm);

  return <section className="ce-entregas" aria-label="Entregas">
    <div className="sr-only" aria-live="polite">{anuncio}</div>
    <header className="ce-entregas-topo">
      <div>
        <strong>Entregas no GitHub</strong>
        <p>Consulta automática a cada {INTERVALO_ENTREGAS_MS / 1000} segundos enquanto a tela está aberta.</p>
        <p>{dados.atualizadoEm ? `Última leitura: ${tempoRelativo(dados.atualizadoEm, agora)}.` : "Sem horário da última leitura."}</p>
      </div>
      <dl className="ce-entregas-numeros">
        <div><dt>PRs abertos</dt><dd>{resumo.abertos}</dd></div>
        <div data-alerta={resumo.ciFalhando > 0}><dt>CI falhando</dt><dd>{resumo.ciFalhando}</dd></div>
        <div><dt>Actions rodando</dt><dd>{resumo.rodando}</dd></div>
        <div><dt>Mesclados hoje</dt><dd>{resumo.mescladosHoje}</dd></div>
      </dl>
    </header>
    <IdentidadeGithub dados={dados} conexao={conexao} />
    <div className="ce-entregas-filtros">
      <label>Repositório <select value={repo} onChange={e => {
        const valor = e.target.value;
        if (valor === "todos" || repoEntregaValido(valor)) setRepo(valor);
      }}><option value="todos">Todos os quatro</option>
        {Object.entries(REPOSITORIOS_ENTREGAS).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
      </select></label>
      <button type="button" className="ce-entregas-botao" disabled={carregando} onClick={() => atualizar.current()}>
        {carregando ? "Atualizando…" : "Atualizar agora"}
      </button>
    </div>
    {anuncio && <p className="ce-entregas-retorno">{anuncio}</p>}
    {(dados.erro || erro) && <p role="alert" className="ce-entregas-erro">{erro ?? dados.erro}</p>}
    {vistos.filter(r => r.erro).map(r => <p key={r.nome} className="ce-entregas-erro">Leitura incompleta de {r.nome}: {r.erro}</p>)}

    <div className="ce-entregas-colunas">
      <section className="ce-entregas-bloco" aria-labelledby="ce-prs">
        <h3 id="ce-prs"><GitPullRequest size={18} aria-hidden="true" /> Pull requests</h3>
        <div className="ce-entregas-nav" role="group" aria-label="Estado dos pull requests">
          <button type="button" className="ce-entregas-botao" aria-pressed={aba === "abertos"} onClick={() => setAba("abertos")}>Abertos ({resumo.abertos})</button>
          <button type="button" className="ce-entregas-botao" aria-pressed={aba === "mesclados"} onClick={() => setAba("mesclados")}>Mesclados em 7 dias</button>
        </div>
        {mergeHabilitado
          ? <p className="ce-item-meta">Revise a ordem quando houver dependência: Scripts → Backend → Frontend → Infra.</p>
          : <p className="ce-item-meta">Somente leitura: merge não habilitado para esta conta ou ambiente.</p>}
        {prs.length === 0 ? <p className="ce-vazio">{aba === "abertos" ? "Nenhum PR aberto." : "Nenhum PR mesclado nesta semana."}</p> : <ul className="ce-entregas-lista">
          {prs.map(({ r, pr }) => {
            if (!repoEntregaValido(r.nome)) return null;
            const nome = r.nome;
            const ci = rotuloCi(pr.ci);
            const feito = confirmados.has(`${nome}:${pr.numero}:${pr.headSha}`);
            const motivo = bloqueioMerge(pr, mergeHabilitado, !!(erro || dados.erro || r.erro));
            return <li key={`${nome}:${pr.numero}`}>
              <div className="ce-entregas-linha"><span className="ce-entregas-repo">{REPOSITORIOS_ENTREGAS[nome]}</span>
                {aba === "abertos" && !feito ? <Selo tom={ci.tom} texto={ci.texto} /> : <Selo tom="ok" texto="Mesclado" />}
              </div>
              <p className="ce-item-titulo"><LinkOriginal url={pr.url}>#{pr.numero} {pr.titulo}</LinkOriginal></p>
              <p className="ce-item-meta">{pr.autor ?? "Autor não informado"}{pr.rascunho ? " · Rascunho" : ""}{aba === "mesclados" && pr.mescladoEm ? ` · ${tempoRelativo(pr.mescladoEm, agora)}` : ""}</p>
              {(pr.origem || pr.branch || pr.destino) && <p className="ce-item-meta"><code>{pr.origem ?? pr.branch ?? "Origem não informada"}</code>{pr.destino && <> → <code>{pr.destino}</code></>}</p>}
              {aba === "abertos" && !feito && mergeHabilitado && <>
                <button type="button" className="ce-entregas-botao ce-merge-botao" disabled={!!motivo}
                  onClick={() => {
                    if (motivo || !pr.headSha || !pr.destino) return;
                    setErroMerge(null);
                    setMerge({ repo: nome, numero: pr.numero, titulo: pr.titulo, sha: pr.headSha, destino: pr.destino });
                  }}><GitMerge size={14} aria-hidden="true" /> Revisar merge</button>
                {motivo && <p className="ce-item-meta">{motivo}</p>}
              </>}
            </li>;
          })}
        </ul>}
      </section>
      <section className="ce-entregas-bloco" aria-labelledby="ce-actions">
        <h3 id="ce-actions"><CircleDashed size={18} aria-hidden="true" /> Actions</h3>
        <p className="ce-item-meta">Selecione uma execução para acompanhar os jobs e as etapas.</p>
        {runs.length === 0 ? <p className="ce-vazio">Nenhuma execução recente.</p> : <ul className="ce-entregas-lista">
          {runs.map(({ r, run }) => {
            if (!repoEntregaValido(r.nome)) return null;
            const nome = r.nome;
            const st = rotuloExecucao(run.status, run.conclusao);
            const aberta = execucao?.repo === nome && execucao.id === run.id;
            return <li key={`${nome}:${run.id}`}>
              <div className="ce-entregas-linha"><span className="ce-entregas-repo">{REPOSITORIOS_ENTREGAS[nome]}</span><Selo tom={st.tom} texto={st.texto} /></div>
              <p className="ce-item-titulo"><LinkOriginal url={run.url}>{run.nome}</LinkOriginal></p>
              {run.commit && <p className="ce-item-meta">{run.commit}</p>}
              <p className="ce-item-meta">{[run.branch, run.evento, tempoRelativo(run.atualizadoEm ?? run.iniciadoEm, agora)].filter(Boolean).join(" · ")}</p>
              <button type="button" className="ce-entregas-botao" aria-expanded={aberta}
                onClick={() => setExecucao(aberta ? null : { repo: nome, id: run.id })}>{aberta ? "Ocultar jobs" : "Ver jobs"}</button>
              {aberta && <JobsExecucao repo={nome} run={run} />}
            </li>;
          })}
        </ul>}
      </section>
    </div>
    {merge && <ConfirmacaoMerge escolha={merge} bloqueio={bloqueio} erro={erroMerge} ocupada={ocupada} cancelar={() => setMerge(null)} confirmar={() => void confirmar()} />}
  </section>;
}
