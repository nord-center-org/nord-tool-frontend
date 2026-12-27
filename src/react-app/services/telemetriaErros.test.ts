import assert from "node:assert/strict";
import { test } from "node:test";
import { criarCaptura, instalarTelemetria, limparEvento, rotaDeTelemetria } from "./telemetriaErros.ts";
import { normalizarCorrelacao } from "./correlacaoErro.ts";

const CANARIO = "pessoa-ficticia@example.test";
const ID = "d3b98aef-71d8-431b-94e2-4d8eb936fa7a";

test("rotas saem como padrões fechados, sem identificador, query ou hash", () => {
  assert.equal(rotaDeTelemetria(`/obras/${CANARIO}?token=${CANARIO}#${CANARIO}`), "/obras/:id");
  assert.equal(rotaDeTelemetria(`/login?email=${CANARIO}`), "/login");
  assert.equal(rotaDeTelemetria(`/desconhecida/${CANARIO}`), "/outra");
});

test("filtro reconstrói o evento e descarta dados automáticos e tags não reconhecidas", () => {
  const input = {
    tags: { categoria: "api", rota: "/obras/:id", idCorrelacao: ID, extra: CANARIO },
    user: { email: CANARIO }, request: { url: CANARIO }, message: CANARIO,
    breadcrumbs: [CANARIO], exception: { stacktrace: CANARIO }, contexts: { dados: CANARIO },
  };
  const limpo = limparEvento(input, "abcdef01");
  assert.ok(limpo);
  assert.deepEqual(limpo.tags, { categoria: "api", rota: "/obras/:id", idCorrelacao: ID });
  assert.equal(limpo.release, "abcdef01");
  assert.ok(!JSON.stringify(limpo).includes(CANARIO));
  assert.equal(limparEvento({ tags: { categoria: "api", rota: CANARIO } }, "abcdef01"), null);
  assert.equal(normalizarCorrelacao(CANARIO), undefined);
});

test("um erro chega por dois caminhos uma vez; cancelamento e falha do coletor são inofensivos", async () => {
  const eventos: unknown[] = [];
  const captura = criarCaptura(async tags => { eventos.push(tags); throw new Error(CANARIO); });
  const erro = new Error(CANARIO);
  captura(erro, "renderizacao", "/login");
  captura(erro, "global", "/login");
  captura(new DOMException(CANARIO, "AbortError"), "rejeicao", "/login");
  await Promise.resolve();
  assert.deepEqual(eventos, [{ categoria: "renderizacao", rota: "/login" }]);
});

test("sem DSN não acessa o navegador nem inicializa o SDK", () => {
  assert.doesNotThrow(() => instalarTelemetria(undefined, "abcdef01"));
});

test("SDK real envia só a lista permitida, com fetch interceptado e sem rede", async (t) => {
  const enviar = t.mock.method(globalThis, "fetch", async () => new Response("{}", { status: 200 }));
  const janela = new EventTarget();
  Object.defineProperty(janela, "location", { value: { pathname: "/obras/" + CANARIO } });
  const descritor = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { value: janela, configurable: true });
  t.after(() => {
    if (descritor) Object.defineProperty(globalThis, "window", descritor);
    else Reflect.deleteProperty(globalThis, "window");
  });
  instalarTelemetria("https://11111111111111111111111111111111@o123.ingest.de.sentry.io/1", "abcdef01");
  const sentry = await import("@sentry/browser");
  sentry.setUser({ email: CANARIO });
  sentry.setContext("privado", { canario: CANARIO });
  const erro = new Error(CANARIO);
  const { reportarErro, registrarFalhaApi } = await import("./telemetriaErros.ts");
  registrarFalhaApi(erro, 500, ID);
  reportarErro(erro, "rejeicao");
  registrarFalhaApi(new Error(CANARIO), 401);
  await new Promise(resolve => setTimeout(resolve, 20));
  await sentry.flush(1000);
  assert.equal(enviar.mock.callCount(), 1);
  const [, init] = enviar.mock.calls[0].arguments as unknown as [string, RequestInit];
  const corpo = typeof init.body === "string" ? init.body : new TextDecoder().decode(init.body as Uint8Array);
  assert.ok(!corpo.includes(CANARIO));
  assert.match(corpo, /"rota":"\/obras\/:id"/);
  assert.ok(corpo.includes(ID));
  assert.equal(init.referrerPolicy, "no-referrer");
});
