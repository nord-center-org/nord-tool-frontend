import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CircleDashed, ExternalLink, GitMerge, GitPullRequest, Loader2, MinusCircle, Rocket, Wrench, XCircle } from "lucide-react";
import { centralEntregasService } from "@/react-app/services/CentralEquipeService";
import {
  INTERVALO_ENTREGAS_MS, linhaDoTempo, novosMesclados, resumoEntregas, rotuloCi, rotuloExecucao, tempoRelativo, tipoExecucao,
  type Entregas, type Tom,
} from "@/react-app/utils/centralEquipe/entregas";

function IconeTom({ tom }: { tom: Tom }) {
  if (tom === "ok") return <CheckCircle2 size={14} aria-hidden="true" />;
  if (tom === "falha") return <XCircle size={14} aria-hidden="true" />;
  if (tom === "rodando") return <Loader2 size={14} aria-hidden="true" className="ce-girando" />;
  return <MinusCircle size={14} aria-hidden="true" />;
}

function Selo({ tom, texto }: { tom: Tom; texto: string }) {
  return <span className="ce-tom" data-tom={tom}><IconeTom tom={tom} />{texto}</span>;
}

function Link({ url, children }: { url: string | null; children: React.ReactNode }) {
  if (!url) return <>{children}</>;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="ce-link">{children}<ExternalLink size={12} aria-hidden="true" /></a>;
}

/** Central da Equipe v2 — Entregas: as implementações entrando, direto do GitHub, atualizando sozinhas. */
export default function PainelEntregas() {
  const [dados, setDados] = useState<Entregas | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [agora, setAgora] = useState(() => new Date());
  const [anuncio, setAnuncio] = useState("");
  const anterior = useRef<Entregas | null>(null);

  useEffect(() => {
    let vivo = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let abort: AbortController | null = null;
    const buscar = async () => {
      if (document.hidden) { timer = setTimeout(buscar, INTERVALO_ENTREGAS_MS); return; }
      abort = new AbortController();
      try {
        const d = await centralEntregasService.entregas(abort.signal);
        if (!vivo || !d) return;
        const novos = novosMesclados(anterior.current, d);
        if (novos.length) setAnuncio(`Entrou agora: ${novos.join(", ")}`);
        anterior.current = d;
        setDados(d);
        setErro(null);
      } catch {
        if (vivo) setErro("Não foi possível atualizar as entregas. Tentando de novo em instantes.");
      } finally {
        if (vivo) { setAgora(new Date()); timer = setTimeout(buscar, INTERVALO_ENTREGAS_MS); }
      }
    };
    const aoVoltar = () => { if (!document.hidden) { clearTimeout(timer); void buscar(); } };
    void buscar();
    document.addEventListener("visibilitychange", aoVoltar);
    return () => { vivo = false; clearTimeout(timer); abort?.abort(); document.removeEventListener("visibilitychange", aoVoltar); };
  }, []);

  if (!dados && !erro) return <p role="status" className="rounded-xl border bg-white p-6 text-slate-600">Carregando as entregas…</p>;
  if (!dados) return <p role="alert" className="rounded-xl border border-red-200 bg-white p-6 text-red-800">{erro}</p>;
  if (!dados.configurado) {
    return <section className="ce-entregas-vazio" aria-label="Entregas">
      <strong>Falta ligar o GitHub ao NordTool</strong>
      <p>Para mostrar os PRs e as Actions, o servidor precisa de um token do GitHub só de leitura e do nome da organização,
        nas variáveis <code>NORD_GITHUB_TOKEN</code> e <code>NORD_GITHUB_ORG</code> do ambiente. Peça a quem administra o deploy.</p>
    </section>;
  }

  const resumo = resumoEntregas(dados, agora);
  const eventos = linhaDoTempo(dados);
  return <section className="ce-entregas" aria-label="Entregas">
    <div className="sr-only" aria-live="polite">{anuncio}</div>
    <div className="ce-entregas-topo">
      <div>
        <strong>Entregas ao vivo</strong>
        <p>Dados reais do GitHub{dados.organizacao ? ` (${dados.organizacao})` : ""}. Atualiza sozinho; última leitura {tempoRelativo(dados.atualizadoEm, agora)}.</p>
      </div>
      <dl className="ce-entregas-numeros">
        <div><dt>PRs abertos</dt><dd>{resumo.abertos}</dd></div>
        <div data-alerta={resumo.ciFalhando > 0}><dt>CI falhando</dt><dd>{resumo.ciFalhando}</dd></div>
        <div><dt>Actions rodando</dt><dd>{resumo.rodando}</dd></div>
        <div><dt>Mesclados hoje</dt><dd>{resumo.mescladosHoje}</dd></div>
      </dl>
    </div>
    {(dados.erro || erro) && <p role="alert" className="ce-entregas-erro">{dados.erro ?? erro}</p>}

    {eventos.length > 0 && <div className="ce-entregas-bloco">
      <h3>Entrando agora</h3>
      <ol className="ce-feed">
        {eventos.map(e => <li key={e.chave}>
          <span className="ce-feed-icone" data-tom={e.tom}>{e.tipo === "mesclado" ? <GitMerge size={16} aria-hidden="true" /> : <IconeTom tom={e.tom} />}</span>
          <div className="min-w-0">
            <p className="ce-feed-titulo"><Link url={e.url}>{e.titulo}</Link></p>
            <p className="ce-feed-detalhe">{e.repositorio}: {e.detalhe}</p>
          </div>
          <time dateTime={e.quando}>{tempoRelativo(e.quando, agora)}</time>
        </li>)}
      </ol>
    </div>}

    <div className="ce-repos">
      {dados.repositorios.map(r => <article key={r.nome} className="ce-repo" aria-label={`Repositório ${r.nome}`}>
        <header><h3><Link url={r.url}>{r.nome}</Link></h3>{r.erro && <Selo tom="falha" texto="Leitura incompleta" />}</header>
        {r.erro && <p className="ce-entregas-erro">{r.erro}</p>}
        <h4><GitPullRequest size={14} aria-hidden="true" /> Abertos ({r.abertos.length})</h4>
        {r.abertos.length === 0 ? <p className="ce-vazio">Nenhum PR aberto.</p> : <ul className="ce-itens">
          {r.abertos.map(p => { const ci = rotuloCi(p.ci); return <li key={p.numero}>
            <p className="ce-item-titulo"><Link url={p.url}>#{p.numero} {p.titulo}</Link></p>
            <p className="ce-item-meta">{p.autor ?? "sem autor"}{p.branch ? ` em ${p.branch}` : ""}{p.rascunho ? " (rascunho)" : ""}</p>
            <Selo tom={ci.tom} texto={ci.texto} />
          </li>; })}
        </ul>}
        <h4><GitMerge size={14} aria-hidden="true" /> Mesclados em 7 dias ({r.mesclados.length})</h4>
        {r.mesclados.length === 0 ? <p className="ce-vazio">Nada mesclado nesta semana.</p> : <ul className="ce-itens">
          {r.mesclados.map(p => <li key={p.numero}>
            <p className="ce-item-titulo"><Link url={p.url}>#{p.numero} {p.titulo}</Link></p>
            <p className="ce-item-meta">{p.autor ?? "sem autor"}, {tempoRelativo(p.mescladoEm, agora)}</p>
          </li>)}
        </ul>}
        <h4><CircleDashed size={14} aria-hidden="true" /> Actions</h4>
        {r.execucoes.length === 0 ? <p className="ce-vazio">Nenhuma execução recente.</p> : <ul className="ce-itens">
          {r.execucoes.map(x => { const st = rotuloExecucao(x.status, x.conclusao); const tipo = tipoExecucao(x.nome); return <li key={x.id}>
            <p className="ce-item-titulo">{tipo === "deploy" ? <Rocket size={13} aria-hidden="true" /> : <Wrench size={13} aria-hidden="true" />} <Link url={x.url}>{x.nome}</Link></p>
            <p className="ce-item-meta">{x.branch ?? ""}{x.commit ? `: ${x.commit}` : ""}, {tempoRelativo(x.atualizadoEm ?? x.iniciadoEm, agora)}</p>
            <Selo tom={st.tom} texto={tipo === "deploy" ? `Deploy: ${st.texto}` : st.texto} />
          </li>; })}
        </ul>}
      </article>)}
    </div>
  </section>;
}
