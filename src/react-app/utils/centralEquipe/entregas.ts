/**
 * Central da Equipe v2 — Entregas: PRs e Actions da organização no GitHub, como o servidor viu agora.
 * Funções puras (testadas) para resumo, rótulos de status e a linha do tempo "Entrando agora".
 */

export type EstadoCi = "SUCESSO" | "FALHA" | "RODANDO" | "SEM_CI";
export type Tom = "ok" | "falha" | "rodando" | "neutro";

export interface PrEntrega {
  numero: number;
  titulo: string;
  autor: string | null;
  branch: string | null;
  url: string | null;
  rascunho: boolean;
  origem?: string | null;
  destino?: string | null;
  headSha?: string | null;
  mergeavel?: boolean | null;
  ci: EstadoCi | null;
  atualizadoEm: string | null;
  mescladoEm: string | null;
}

export interface ExecucaoEntrega {
  id: number;
  nome: string;
  branch: string | null;
  evento: string | null;
  status: string | null;
  conclusao: string | null;
  commit: string;
  iniciadoEm: string | null;
  atualizadoEm: string | null;
  url: string | null;
}

export interface RepositorioEntregas {
  nome: string;
  url: string | null;
  erro: string | null;
  abertos: PrEntrega[];
  mesclados: PrEntrega[];
  execucoes: ExecucaoEntrega[];
}

export interface Entregas {
  configurado: boolean;
  mergeHabilitado?: boolean;
  githubConexaoDisponivel?: boolean;
  githubConectado?: boolean;
  githubLogin?: string | null;
  organizacao: string | null;
  atualizadoEm: string | null;
  erro: string | null;
  repositorios: RepositorioEntregas[];
}

/** De quanto em quanto tempo a tela pergunta ao servidor (o servidor guarda a foto por 20 s). */
export const INTERVALO_ENTREGAS_MS = 15_000;

export function rotuloCi(ci: EstadoCi | null): { texto: string; tom: Tom } {
  switch (ci) {
    case "SUCESSO": return { texto: "CI verde", tom: "ok" };
    case "FALHA": return { texto: "CI falhou", tom: "falha" };
    case "RODANDO": return { texto: "CI rodando", tom: "rodando" };
    default: return { texto: "Sem CI", tom: "neutro" };
  }
}

const CONCLUSOES: Record<string, { texto: string; tom: Tom }> = {
  success: { texto: "Concluída", tom: "ok" },
  failure: { texto: "Falhou", tom: "falha" },
  timed_out: { texto: "Estourou o tempo", tom: "falha" },
  startup_failure: { texto: "Não iniciou", tom: "falha" },
  action_required: { texto: "Pede ação", tom: "falha" },
  cancelled: { texto: "Cancelada", tom: "neutro" },
  skipped: { texto: "Pulada", tom: "neutro" },
  neutral: { texto: "Concluída", tom: "neutro" },
};

export function rotuloExecucao(status: string | null, conclusao: string | null): { texto: string; tom: Tom } {
  if (status === "queued" || status === "waiting" || status === "pending" || status === "requested") return { texto: "Na fila", tom: "rodando" };
  if (status !== "completed") return { texto: "Rodando", tom: "rodando" };
  return CONCLUSOES[conclusao ?? ""] ?? { texto: "Concluída", tom: "neutro" };
}

/** Nome da execução em português simples quando é build ou deploy conhecido. */
export function tipoExecucao(nome: string): "deploy" | "build" | "outro" {
  const n = nome.toLowerCase();
  if (/(deploy|cd\b|railway|release|aplicar)/.test(n)) return "deploy";
  if (/(build|ci\b|test|lint|pipeline|valida)/.test(n)) return "build";
  return "outro";
}

export function resumoEntregas(e: Entregas, agora: Date): { abertos: number; ciFalhando: number; rodando: number; mescladosHoje: number } {
  const hoje = diaSP(agora);
  let abertos = 0, ciFalhando = 0, rodando = 0, mescladosHoje = 0;
  for (const r of e.repositorios) {
    abertos += r.abertos.length;
    ciFalhando += r.abertos.filter(p => p.ci === "FALHA").length;
    rodando += r.execucoes.filter(x => x.status !== "completed").length;
    mescladosHoje += r.mesclados.filter(p => p.mescladoEm && diaSP(new Date(p.mescladoEm)) === hoje).length;
  }
  return { abertos, ciFalhando, rodando, mescladosHoje };
}

const fmtDia = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });
function diaSP(d: Date): string { return fmtDia.format(d); }

export interface EventoEntrega {
  chave: string;
  quando: string;
  repositorio: string;
  tipo: "mesclado" | "execucao";
  titulo: string;
  detalhe: string;
  tom: Tom;
  url: string | null;
}

/** "Entrando agora": PRs mesclados e execuções das Actions de todos os repositórios, do mais novo ao mais antigo. */
export function linhaDoTempo(e: Entregas, limite = 12): EventoEntrega[] {
  const eventos: EventoEntrega[] = [];
  for (const r of e.repositorios) {
    for (const p of r.mesclados) {
      if (!p.mescladoEm) continue;
      eventos.push({ chave: `m:${r.nome}:${p.numero}`, quando: p.mescladoEm, repositorio: r.nome, tipo: "mesclado",
        titulo: `#${p.numero} ${p.titulo}`, detalhe: "PR mesclado", tom: "ok", url: p.url });
    }
    for (const x of r.execucoes) {
      const quando = x.atualizadoEm ?? x.iniciadoEm;
      if (!quando) continue;
      const rotulo = rotuloExecucao(x.status, x.conclusao);
      eventos.push({ chave: `x:${r.nome}:${x.id}`, quando, repositorio: r.nome, tipo: "execucao",
        titulo: x.commit || x.nome, detalhe: `${x.nome}${x.branch ? ` em ${x.branch}` : ""}: ${rotulo.texto}`, tom: rotulo.tom, url: x.url });
    }
  }
  return eventos.sort((a, b) => b.quando.localeCompare(a.quando)).slice(0, limite);
}

/** PRs que acabaram de ser mesclados desde a consulta anterior (para avisar quem está olhando). */
export function novosMesclados(antes: Entregas | null, agora: Entregas): string[] {
  if (!antes) return [];
  const vistos = new Set(antes.repositorios.flatMap(r => r.mesclados.map(p => `${r.nome}#${p.numero}`)));
  return agora.repositorios.flatMap(r => r.mesclados.filter(p => !vistos.has(`${r.nome}#${p.numero}`)).map(p => `${r.nome}#${p.numero}`));
}

export function tempoRelativo(iso: string | null, agora: Date): string {
  if (!iso) return "";
  const s = Math.max(0, Math.round((agora.getTime() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "agora";
  const m = Math.round(s / 60);
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}

export const REPOSITORIOS_ENTREGAS = {
  "nord-tool-scripts-sql": "Scripts",
  "nord-tool-backend": "Backend",
  "nord-tool-frontend": "Frontend",
  "nord-center-infra-agent": "Infra",
} as const;
export type RepoEntrega = keyof typeof REPOSITORIOS_ENTREGAS;
export function repoEntregaValido(nome: string): nome is RepoEntrega {
  return Object.prototype.hasOwnProperty.call(REPOSITORIOS_ENTREGAS, nome);
}

export interface JobEntrega {
  id: number;
  nome: string;
  status: string | null;
  conclusao: string | null;
  url: string | null;
  etapas: { nome: string; status: string | null; conclusao: string | null }[];
}

export function bloqueioMerge(pr: PrEntrega, habilitado: boolean, somenteLeitura = false): string | null {
  if (!habilitado) return "Merge não habilitado para esta conta ou ambiente.";
  if (somenteLeitura) return "Aguarde uma leitura atualizada do GitHub.";
  if (pr.rascunho !== false) return "Marque o PR como pronto no GitHub.";
  if (pr.destino !== "develop") return "Só é possível mesclar com destino a develop.";
  if (!pr.headSha || !/^[a-f0-9]{40}$/i.test(pr.headSha)) return "Sem commit válido para confirmar.";
  if (pr.mergeavel === false) return "O GitHub bloqueou o merge.";
  if (pr.ci !== "SUCESSO") return "Aguarde as verificações do CI passarem.";
  return null;
}

export function ordenarEntregas<T>(itens: T[], quando: (item: T) => string | null): T[] {
  return [...itens].sort((a, b) => (quando(b) ?? "").localeCompare(quando(a) ?? ""));
}

export function urlOriginalEntrega(url: string | null): string | null {
  if (!url) return null;
  try {
    const destino = new URL(url);
    return destino.origin === "https://github.com" && !destino.username && !destino.password ? destino.href : null;
  } catch { return null; }
}

export const CHAVE_GITHUB_PENDENTE = "@NordTool:entregas:github-pendente";
const GITHUB_PENDENTE_MS = 10 * 60_000;

export function stateGithubValido(state: string): boolean {
  return /^[A-Za-z0-9_-]{24,200}$/.test(state);
}

export function inicioOAuthGithub(url: string): { url: string; state: string } | null {
  try {
    const destino = new URL(url);
    const [state, ...extras] = destino.searchParams.getAll("state");
    if (destino.origin !== "https://github.com" || destino.pathname !== "/login/oauth/authorize"
      || destino.username || destino.password || destino.hash || extras.length || !state || !stateGithubValido(state)) return null;
    return { url: destino.href, state };
  } catch { return null; }
}

export function consumirRetornoGithub(
  storage: Pick<Storage, "getItem" | "removeItem">,
  state: string,
  agora = Date.now(),
): boolean {
  if (!stateGithubValido(state)) return false;
  try {
    const anterior = JSON.parse(storage.getItem(CHAVE_GITHUB_PENDENTE) ?? "null") as { state?: unknown; iniciouEm?: unknown } | null;
    if (anterior?.state !== state) return false;
    storage.removeItem(CHAVE_GITHUB_PENDENTE);
    return typeof anterior.iniciouEm === "number"
      && Number.isFinite(anterior.iniciouEm) && agora - anterior.iniciouEm >= 0 && agora - anterior.iniciouEm < GITHUB_PENDENTE_MS;
  } catch { return false; }
}
