import assert from "node:assert/strict";
import { test } from "node:test";
import { cortarRepetidosSnes } from "./quadrosSnes.ts";

test("descarta lotes e prefixos que o convidado já recebeu pelo histórico", () => {
  assert.deepEqual(cortarRepetidosSnes([[24, 1], [25, 2]], 30), []);
  assert.deepEqual(cortarRepetidosSnes([[28, 1], [29, 2], [30, 4], [31, 8]], 30), [[30, 4], [31, 8]]);
});

test("aceita a sequência normal e falha se faltar um quadro real", () => {
  assert.deepEqual(cortarRepetidosSnes([[31, 0]], 31), [[31, 0]]);
  assert.equal(cortarRepetidosSnes([[32, 0]], 31), null);
});
