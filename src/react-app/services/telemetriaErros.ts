import { normalizarCorrelacao } from "./correlacaoErro.ts";

const categorias = ["renderizacao", "global", "rejeicao", "api"] as const;
type Categoria = typeof categorias[number];
const rotas = new Set([
  "/", "/login", "/cadastro", "/esqueci-senha", "/redefinir-senha", "/confirmar-email",
  "/entrega", "/configuracoes", "/central-equipe", "/sac", "/lugia", "/conta/dados",
  "/conta/senha", "/conta/avatar", "/gestao/games", "/gestao/repertorio",
  "/organizacional/diario-obras", "/organizacional/controle-chaves",
]);
const padroes: ReadonlyArray<readonly [RegExp, string]> = [
  [/^\/obras\/[^/]+\/?$/, "/obras/:id"],
  [/^\/gestao\/games\/[^/]+\/?$/, "/gestao/games/:id"],
];
const fallback = "/outra";
const rotasDeSaida = new Set([...rotas, ...padroes.map(([, rota]) => rota), fallback]);

export function rotaDeTelemetria(caminho: string): string {
  const pathname = caminho.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
  if (rotas.has(pathname)) return pathname;
  return padroes.find(([regex]) => regex.test(pathname))?.[1] ?? fallback;
}

export function limparEvento(evento: {
  event_id?: string;
  tags?: Record<string, unknown>;
}, release: string) {
  const categoria = categorias.find(item => item === evento.tags?.categoria);
  const rota = evento.tags?.rota;
  if (!categoria || typeof rota !== "string" || !rotasDeSaida.has(rota)) return null;
  const id = categoria === "api" ? normalizarCorrelacao(evento.tags?.idCorrelacao) : undefined;
  return {
    event_id: /^[a-f\d]{32}$/i.test(evento.event_id ?? "") ? evento.event_id : undefined,
    release: /^[a-f\d]{7,40}$/i.test(release) ? release : "desenvolvimento",
    type: undefined,
    platform: "javascript",
    message: `Erro do frontend: ${categoria}`,
    fingerprint: [categoria, rota],
    tags: { categoria, rota, ...(id ? { idCorrelacao: id } : {}) },
  };
}

export function criarCaptura(enviar: (tags: Record<string, string>) => void | Promise<void>) {
  const vistos = new WeakSet<object>();
  let janela = 0;
  let quantidade = 0;
  return (erro: unknown, categoria: Categoria, pathname: string, correlacao?: string) => {
    try {
      if (erro && typeof erro === "object") {
        if (("name" in erro && erro.name === "AbortError") || vistos.has(erro)) return;
        vistos.add(erro);
      }
      const agora = Date.now();
      if (agora - janela >= 60_000) { janela = agora; quantidade = 0; }
      if (quantidade >= 10) return;
      quantidade++;
      const id = categoria === "api" ? normalizarCorrelacao(correlacao) : undefined;
      void Promise.resolve(enviar({ categoria, rota: rotaDeTelemetria(pathname), ...(id ? { idCorrelacao: id } : {}) }))
        .catch(() => { /* A telemetria nunca deve gerar outro erro. */ });
    } catch { /* A recuperação do app tem prioridade. */ }
  };
}

type Captura = ReturnType<typeof criarCaptura>;
let capturar: Captura | undefined;
const falhasApi = new WeakMap<object, { status: number; correlacao?: string }>();

export function correlacaoDaFalha(erro: object): string | undefined {
  return falhasApi.get(erro)?.correlacao;
}

export function registrarFalhaApi(erro: Error, status: number, correlacao?: string) {
  falhasApi.set(erro, { status, correlacao });
  if (status >= 500) reportarErro(erro, "api", correlacao);
}
export function reportarErro(erro: unknown, categoria: Categoria, correlacao?: string) {
  if (!capturar) return;
  const falha = erro && typeof erro === "object" ? falhasApi.get(erro) : undefined;
  if (falha && falha.status < 500) return;
  capturar(erro, falha ? "api" : categoria, window.location.pathname, falha?.correlacao ?? correlacao);
}

export function instalarTelemetria(dsn: string | undefined, release: string) {
  if (!dsn || capturar) return;
  const sdk = import("@sentry/browser").then(sentry => {
    sentry.init({
      dsn,
      defaultIntegrations: false,
      integrations: [],
      dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
      sendClientReports: false,
      beforeSend: evento => limparEvento(evento, release),
      transportOptions: { fetchOptions: { credentials: "omit", referrerPolicy: "no-referrer" } },
    });
    return sentry;
  }).catch(() => undefined);
  capturar = criarCaptura(async tags => { (await sdk)?.captureEvent({ tags }); });
  window.addEventListener("error", evento => {
    if (evento instanceof ErrorEvent) reportarErro(evento.error, "global");
  });
  window.addEventListener("unhandledrejection", evento => reportarErro(evento.reason, "rejeicao"));
}
