import assert from "node:assert/strict";
import { test } from "node:test";

import { juntarCapturados, lerEstadoVigia, lerIgnorados, lerPendentes, textoPausa } from "./capturaClipboard.ts";

const id = (() => { let n = 0; return () => `i${++n}`; })();

test("junta o que chegou e deixa de fora o que parece senha", () => {
  const r = juntarCapturados([], [
    { texto: "endereço da obra", programa: "WINWORD.EXE", quando: 1 },
    { texto: "Sx9!kq2#Lm7@pz", programa: "chrome.exe", quando: 2 },
    { texto: "   ", programa: "x.exe", quando: 3 },
    { texto: "outra nota", programa: "notepad.exe", quando: 4 },
  ], 1000, 7, id);
  assert.equal(r.guardados, 2);
  assert.equal(r.recusados, 1);
  assert.deepEqual(r.lista.map(i => i.texto), ["outra nota", "endereço da obra"]);
});

test("lê o estado e os pendentes com cuidado", () => {
  assert.deepEqual(lerEstadoVigia({ ligado: true, ignorados: ["KeePass.exe", 3], rodando: true, pausa: 90 }), { ligado: true, ignorados: ["KeePass.exe"], rodando: true, pausa: 90 });
  assert.equal(lerEstadoVigia(null), null);
  assert.deepEqual(lerPendentes([{ texto: "a", programa: "x.exe", quando: 5 }, { nada: 1 }, "b"]), [{ texto: "a", programa: "x.exe", quando: 5 }]);
  assert.deepEqual(lerPendentes("x"), []);
});

test("programas ignorados sem repetir e pausa em palavras", () => {
  assert.deepEqual(lerIgnorados("KeePass.exe, keepass.EXE; 1Password.exe\n"), ["KeePass.exe", "1Password.exe"]);
  assert.equal(textoPausa(600), "pausada por mais 10 min");
  assert.equal(textoPausa(3600), "pausada por mais 1 h");
  assert.equal(textoPausa(5400), "pausada por mais 1 h 30 min");
});
