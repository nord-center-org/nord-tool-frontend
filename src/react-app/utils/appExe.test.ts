import { test } from "node:test";
import assert from "node:assert/strict";
import { entrarPeloCofre, guardarAparelho, invocadorExe, lerAparelho, sairDoCofre, type Invocar } from "./appExe.ts";

function cofreFalso(inicial: string | null = null) {
  const estado = { valor: inicial, chamadas: [] as string[] };
  const invocar: Invocar = async (comando, argumentos) => {
    estado.chamadas.push(comando);
    if (comando === "cofre_ler") return estado.valor;
    if (comando === "cofre_gravar") { estado.valor = String(argumentos?.valor); return null; }
    if (comando === "cofre_apagar") { estado.valor = null; return null; }
    throw new Error("comando desconhecido");
  };
  return { estado, invocar };
}

function resposta(status: number, corpo: unknown = null) {
  return { status, ok: status >= 200 && status < 300, json: async () => corpo };
}

const APARELHO = JSON.stringify({ token: "tk", api: "https://api.exemplo/api/v1/nord-tool/" });

test("só acha o Exe quando o Tauri expõe o invoke", () => {
  assert.equal(invocadorExe(undefined), null);
  assert.equal(invocadorExe({}), null);
  assert.equal(invocadorExe({ __TAURI_INTERNALS__: {} }), null);
  assert.equal(typeof invocadorExe({ __TAURI_INTERNALS__: { invoke: async () => null } }), "function");
});

test("lê do cofre só um aparelho válido", () => {
  assert.deepEqual(lerAparelho(APARELHO), { token: "tk", api: "https://api.exemplo/api/v1/nord-tool" });
  assert.deepEqual(lerAparelho(JSON.stringify({ token: "t", api: "http://localhost:8080/api" })), { token: "t", api: "http://localhost:8080/api" });
  assert.equal(lerAparelho(null), null);
  assert.equal(lerAparelho("não é json"), null);
  assert.equal(lerAparelho(JSON.stringify({ token: "", api: "https://a" })), null);
  assert.equal(lerAparelho(JSON.stringify({ token: "t", api: "http://api.exemplo" })), null);
});

test("guarda o aparelho no cofre e recusa URL insegura", async () => {
  const { estado, invocar } = cofreFalso();
  assert.equal(await guardarAparelho(invocar, "tk", "http://api.exemplo"), false);
  assert.equal(estado.valor, null);
  assert.equal(await guardarAparelho(invocar, "tk", "https://api.exemplo"), true);
  assert.deepEqual(lerAparelho(estado.valor), { token: "tk", api: "https://api.exemplo" });
});

test("entra pelo cofre e devolve o corpo da sessão", async () => {
  const { invocar } = cofreFalso(APARELHO);
  const urls: string[] = [];
  const sessao = await entrarPeloCofre(invocar, async (url, init) => {
    urls.push(url);
    assert.deepEqual(JSON.parse(init.body), { txToken: "tk" });
    return resposta(200, { body: { token: "sessao" } });
  });
  assert.deepEqual(sessao, { token: "sessao" });
  assert.deepEqual(urls, ["https://api.exemplo/api/v1/nord-tool/auth/aparelho/entrar"]);
});

test("aparelho desconectado limpa o cofre; sem rede, o cofre fica", async () => {
  const recusado = cofreFalso(APARELHO);
  assert.equal(await entrarPeloCofre(recusado.invocar, async () => resposta(401)), null);
  assert.equal(recusado.estado.valor, null);

  const semRede = cofreFalso(APARELHO);
  assert.equal(await entrarPeloCofre(semRede.invocar, async () => { throw new Error("offline"); }), null);
  assert.equal(semRede.estado.valor, APARELHO);

  const vazio = cofreFalso();
  assert.equal(await entrarPeloCofre(vazio.invocar, async () => { throw new Error("não devia chamar"); }), null);
});

test("sair desconecta no servidor e limpa o cofre", async () => {
  const { estado, invocar } = cofreFalso(APARELHO);
  const urls: string[] = [];
  await sairDoCofre(invocar, async url => { urls.push(url); return resposta(204); });
  assert.deepEqual(urls, ["https://api.exemplo/api/v1/nord-tool/auth/aparelho/sair"]);
  assert.equal(estado.valor, null);
});
