import assert from "node:assert/strict";
import test from "node:test";
import { LUZ_TANQUES, nevoaTanques } from "./luzTanques.ts";

test("Tanques: três climas próprios, luz legível e paletas determinísticas", () => {
  assert.deepEqual(Object.keys(LUZ_TANQUES), ["deserto", "neve", "fabrica"]);
  assert.equal(new Set(Object.values(LUZ_TANQUES).map(t => t.clima)).size, 3);
  for (const t of Object.values(LUZ_TANQUES)) {
    assert.ok(t.ambiente >= 1.2 && t.intensidade > 1.8 && t.preenchimento > .5);
    assert.ok(t.exposicao >= 1 && t.exposicao <= 1.2);
    assert.ok(t.posicao.every(Number.isFinite));
  }
});

test("Tanques: neblina nunca encobre o limite da arena em nenhum enquadramento", () => {
  for (const d of [40, 80, 120, 240, 600]) {
    const n = nevoaTanques(d, 42);
    assert.ok(n.perto > d + Math.hypot(21, 21));
    assert.ok(n.longe > n.perto);
  }
  assert.ok(Number.isFinite(nevoaTanques(NaN, Infinity).perto));
});
