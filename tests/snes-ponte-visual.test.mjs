import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { conectarJanelaSnes } from "../public/games-player/snes/ponte-online.mjs";

test("o iframe anuncia o primeiro quadro apenas quando a reprise chegou ao vivo", async () => {
  const win = new EventTarget();
  win.location = { origin: "https://nord.test" };
  win.parent = { closed: false, postMessage() {} };
  win.setInterval = setInterval;
  win.clearInterval = clearInterval;
  globalThis.window = win;
  const { port1, port2 } = new MessageChannel();
  const hash = "f".repeat(64), nonce = "a".repeat(32);
  const ponte = conectarJanelaSnes(nonce, {
    iniciar: () => ({ build: hash, pal: false }),
    comecar() {},
    quadro: () => "aceito",
    encerrar() {},
  });
  try {
    let resposta = once(port1, "message");
    win.dispatchEvent(Object.assign(new Event("message"), {
      origin: win.location.origin, source: win.parent, ports: [port2],
      data: { t: "nord-snes:init", v: 1, nonce, sha256: hash, anfitriao: false, vaga: 1 },
    }));
    const [pronto] = await resposta;
    assert.equal(pronto.quadroVisivel, true);
    resposta = once(port1, "message");
    port1.postMessage({ t: "iniciar", replay: true });
    port1.postMessage({ t: "ping" });
    assert.equal((await resposta)[0].t, "pong");
    resposta = once(port1, "message");
    ponte.mostrouQuadro();
    port1.postMessage({ t: "ao-vivo" });
    assert.equal((await resposta)[0].t, "ao-vivo");
    resposta = once(port1, "message");
    ponte.mostrouQuadro();
    assert.equal((await resposta)[0].t, "quadro-visivel");
  } finally {
    ponte.terminar("teste");
    port1.close();
    delete globalThis.window;
  }
});