import { test } from "node:test";
import assert from "node:assert/strict";

import { lerMapaTeclado, mesmas, nomeTecla, problemaDasTrocas } from "./remapearTeclado.ts";

test("lê o mapa e confere as trocas", () => {
  const m = lerMapaTeclado({ atual: [[0x3a, 0x1d], [0xe052, 0], ["x", 1]], desfazer: true });
  assert.deepEqual(m, { atual: [[0x3a, 0x1d], [0xe052, 0]], desfazer: true });
  assert.equal(lerMapaTeclado({ atual: null }).atual, null);
  assert.equal(`${nomeTecla(0x3a)} → ${nomeTecla(0x1d)} / ${nomeTecla(0)}`, "Caps Lock → Ctrl esquerdo / nada (desligada)");
  assert.equal(problemaDasTrocas([[0x3a, 0x1d]]), null);
  assert.match(problemaDasTrocas([[0x3a, 0x3a]]) ?? "", /ela mesma/);
  assert.match(problemaDasTrocas([[0x3a, 0x1d], [0x3a, 0]]) ?? "", /duas trocas/);
  assert.equal(mesmas([[1, 2]], [[1, 2]]) && !mesmas([[1, 2]], [[2, 1]]), true);
});
