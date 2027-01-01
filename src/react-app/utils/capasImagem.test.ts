import { test } from "node:test";
import assert from "node:assert/strict";

import { CAPAS, corDeFundo, descreverTamanho, tamanhoLivre } from "./capasImagem.ts";

test("os tamanhos prontos cabem no editor e têm ids únicos", () => {
  assert.equal(new Set(CAPAS.map(c => c.id)).size, CAPAS.length);
  for (const c of CAPAS) assert.ok(c.w <= 4096 && c.h <= 4096 && c.w >= 16 && c.h >= 16, c.id);
});

test("cor de fundo, tamanho livre e descrição", () => {
  assert.equal(corDeFundo("#1D4ED8"), "#1d4ed8");
  assert.equal(corDeFundo("red; background:url(x)"), "#ffffff");
  assert.deepEqual(tamanhoLivre(9000, 3.4), { w: 4096, h: 16 });
  assert.deepEqual(tamanhoLivre(Number.NaN, 800.6), { w: 16, h: 801 });
  assert.equal(descreverTamanho(1920, 1080), "1920 × 1080 (16:9)");
  assert.equal(descreverTamanho(1240, 1754), "1240 × 1754");
  assert.equal(descreverTamanho(1080, 1080), "1080 × 1080 (1:1)");
});
