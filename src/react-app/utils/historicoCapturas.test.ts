import assert from "node:assert/strict";
import { test } from "node:test";

import { legendaDaCaptura, quaisSaem, tamanhoMiniatura, tituloDaCaptura } from "./historicoCapturas.ts";

test("quaisSaem tira as mais antigas além do limite", () => {
  const lista = [{ id: "a", criado: 3 }, { id: "b", criado: 1 }, { id: "c", criado: 2 }, { id: "d", criado: 4 }];
  assert.deepEqual(quaisSaem(lista, 2), ["c", "b"]);
  assert.deepEqual(quaisSaem(lista, 10), []);
  assert.deepEqual(quaisSaem(lista, 0).sort(), ["a", "b", "c", "d"]);
});

test("título e legenda da captura", () => {
  const criado = new Date(2027, 0, 1, 9, 5).getTime();
  assert.equal(tituloDaCaptura(criado), "Captura de 01/01/2027 às 09:05");
  assert.equal(legendaDaCaptura("   ", criado), "Captura de 01/01/2027 às 09:05");
  assert.equal(legendaDaCaptura(" Fissura  na\nlaje ", criado), "Fissura na laje");
  const longa = legendaDaCaptura("x".repeat(400), criado, 10);
  assert.equal(longa.length, 10);
  assert.ok(longa.endsWith("…"));
});

test("miniatura mantém a proporção e não amplia", () => {
  assert.deepEqual(tamanhoMiniatura(1920, 1080), { w: 240, h: 135 });
  assert.deepEqual(tamanhoMiniatura(500, 2000), { w: 60, h: 240 });
  assert.deepEqual(tamanhoMiniatura(100, 50), { w: 100, h: 50 });
  assert.deepEqual(tamanhoMiniatura(0, 0), { w: 1, h: 1 });
});
