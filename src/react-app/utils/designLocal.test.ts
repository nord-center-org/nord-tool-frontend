import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_IMAGENS_LOCAIS, idsRecentes, novoIdLocal } from "./designLocal.ts";

test("o id da imagem local nunca repete, nem no mesmo milissegundo", () => {
  const a = novoIdLocal(1000);
  const b = novoIdLocal(1000);
  const c = novoIdLocal(500);
  assert.ok(b > a && c > b);
  assert.equal(novoIdLocal(10_000_000_000_000), 10_000_000_000_000);
});

test("a aba Imagens mostra as mais novas primeiro, até o limite", () => {
  assert.deepEqual(idsRecentes([3, "x", 10, 7]), [10, 7, 3]);
  const muitas = Array.from({ length: MAX_IMAGENS_LOCAIS + 5 }, (_, i) => i);
  assert.equal(idsRecentes(muitas).length, MAX_IMAGENS_LOCAIS);
  assert.equal(idsRecentes(muitas)[0], MAX_IMAGENS_LOCAIS + 4);
});
