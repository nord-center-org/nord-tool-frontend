import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

import { cachesDeAbertura, limparAbertura } from "./aberturaOffline.ts";

const ORIGEM = "https://nordtool.test";

/** Caches de mentira, do jeito que o service worker e a tela usam. */
function cachesFalsos() {
  const lojas = new Map<string, Map<string, Response>>();
  const chave = (r: Request | string) => (typeof r === "string" ? new URL(r, ORIGEM).href : r.url);
  const loja = (nome: string) => { if (!lojas.has(nome)) lojas.set(nome, new Map()); return lojas.get(nome)!; };
  return {
    lojas,
    async open(nome: string) {
      const l = loja(nome);
      return {
        async match(r: Request | string) { return l.get(chave(r))?.clone(); },
        async put(r: Request | string, resp: Response) { l.set(chave(r), resp); },
      };
    },
    async match(r: Request | string, op: { cacheName: string }) { return lojas.get(op.cacheName)?.get(chave(r))?.clone(); },
    async keys() { return [...lojas.keys()]; },
    async delete(nome: string) { return lojas.delete(nome); },
  };
}

const basica = (corpo: string, tipo: string) => {
  const r = new Response(corpo, { headers: { "content-type": tipo } });
  Object.defineProperty(r, "type", { value: "basic" });
  return r;
};

function carregarSw(fetchFalso: (r: Request) => Promise<Response>) {
  const ouvintes: Record<string, (e: unknown) => void> = {};
  const c = cachesFalsos();
  const self = { location: { origin: ORIGEM }, addEventListener: (n: string, f: (e: unknown) => void) => { ouvintes[n] = f; }, clients: { claim: async () => {} }, skipWaiting() {} };
  vm.runInNewContext(readFileSync("public/sw.js", "utf8"), { self, caches: c, fetch: fetchFalso, Response, URL, Promise });
  const pedir = async (url: string, mode: RequestMode = "cors") => {
    let resposta: Promise<Response> | undefined;
    const req = new Request(url.startsWith("http") ? url : ORIGEM + url);
    Object.defineProperty(req, "mode", { value: mode });
    ouvintes.fetch({ request: req, respondWith: (p: Promise<Response>) => { resposta = p; } });
    return resposta;
  };
  return { c, pedir };
}

test("sw: a página vem da rede e a cópia guardada só serve sem internet", async () => {
  let online = true;
  const { c, pedir } = carregarSw(async () => { if (!online) throw new TypeError("sem rede"); return basica("<html>v1</html>", "text/html"); });
  assert.equal(await (await pedir("/obras", "navigate"))!.text(), "<html>v1</html>");
  online = false;
  assert.equal(await (await pedir("/qualquer-tela", "navigate"))!.text(), "<html>v1</html>");
  assert.ok(c.lojas.has("nordtool-abertura-pagina-v1"));
});

test("sw: sem cópia guardada, a falha de rede segue adiante", async () => {
  const { pedir } = carregarSw(async () => { throw new TypeError("sem rede"); });
  await assert.rejects(pedir("/", "navigate")!, TypeError);
});

test("sw: arquivos de /assets/ ficam guardados e saem quando a página muda", async () => {
  let versao = "v1";
  let buscas = 0;
  const { c, pedir } = carregarSw(async (r) => {
    buscas++;
    return r.url.endsWith(".js") ? basica("codigo", "text/javascript") : basica(`<html>${versao}</html>`, "text/html");
  });
  await pedir("/", "navigate");
  await (await pedir("/assets/index-abc.js"))!.text();
  await (await pedir("/assets/index-abc.js"))!.text();
  assert.equal(buscas, 2, "o segundo pedido do arquivo não vai à rede");
  versao = "v2";
  await pedir("/", "navigate");
  assert.ok(!c.lojas.has("nordtool-abertura-arquivos-v1"), "a versão nova apaga os arquivos antigos");
});

test("sw: fica de fora a API, outro site, as páginas estáticas e um arquivo que voltou como HTML", async () => {
  const { c, pedir } = carregarSw(async () => basica("<html>app</html>", "text/html"));
  assert.equal(await pedir("/api/obras"), undefined);
  assert.equal(await pedir("/games-player/index.html", "navigate"), undefined);
  await (await pedir("/assets/sumiu.js"))!.text();
  assert.equal(c.lojas.get("nordtool-abertura-arquivos-v1")?.size ?? 0, 0);
  assert.equal(await pedir("https://outro.site/assets/x.js"), undefined);
});

test("limparAbertura apaga só os caches de abertura", async () => {
  const nomes = new Set(["nordtool-abertura-pagina-v1", "nordtool-abertura-arquivos-v1", "outro"]);
  const c = { keys: async () => [...nomes], delete: async (n: string) => nomes.delete(n) };
  assert.deepEqual(await cachesDeAbertura(c), ["nordtool-abertura-pagina-v1", "nordtool-abertura-arquivos-v1"]);
  assert.equal(await limparAbertura(c), 2);
  assert.deepEqual([...nomes], ["outro"]);
  assert.deepEqual(await cachesDeAbertura(null), []);
});
