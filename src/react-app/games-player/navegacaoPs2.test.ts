import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { strict as assert } from "node:assert";
import { test } from "node:test";

type Evento = { notification: { close: () => void; data: { url: string } }; waitUntil: (abertura: Promise<void>) => void };
const origem = "https://nord.example.invalid";

async function simular(caminhos: string[]) {
  const acoes: string[] = [];
  const janelas = caminhos.map(caminho => ({
    url: new URL(caminho, origem).href,
    focus: async () => { acoes.push("foco " + caminho); },
    navigate: async (url: string) => { acoes.push("navegar " + url); },
  }));
  let clicar: ((e: Evento) => void) | undefined;
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    URL, self: {
      addEventListener: (nome: string, callback: (e: Evento) => void) => {
        if (nome === "notificationclick") clicar = callback;
      },
      location: { origin: origem },
      clients: { matchAll: async () => janelas, openWindow: async (url: string) => { acoes.push("abrir " + url); } },
    },
  });
  let resultado: Promise<void> | undefined;
  clicar?.({
    notification: { close: () => undefined, data: { url: "/gestao/games" } },
    waitUntil: p => { resultado = p; },
  });
  assert.ok(resultado);
  await resultado;
  return acoes;
}

test("aviso usa a aba do aplicativo, sem tirar o foco do emulador por navegação", async () => {
  assert.deepEqual(await simular(["/games-player/ps2/index.html", "/"]), ["foco /", "navegar " + origem + "/gestao/games"]);
});

test("se apenas o emulador estiver aberto, aviso abre uma aba própria", async () => {
  assert.deepEqual(await simular(["/games-player/ps2/index.html"]), ["abrir " + origem + "/gestao/games"]);
});
