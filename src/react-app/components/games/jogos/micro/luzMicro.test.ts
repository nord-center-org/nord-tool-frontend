import test from "node:test";
import assert from "node:assert/strict";
import { MICRO_PISTAS } from "../../../../utils/games/microCorrida.ts";
import { LUZ_MICRO } from "./luzMicro.ts";

test("as vinte pistas têm direção visual própria, com iluminação legível e estável", () => {
  assert.deepEqual(new Set(Object.keys(LUZ_MICRO)), new Set(MICRO_PISTAS));
  assert.equal(new Set(Object.values(LUZ_MICRO).map(l => l.clima)).size, 20);
  for (const p of MICRO_PISTAS) {
    const l = LUZ_MICRO[p];
    assert.ok(l.forca >= 1.5 && l.forca <= 3.5 && l.ambiente >= 1 && l.ambiente <= 2);
    assert.ok(l.posicao.every(Number.isFinite) && l.posicao[1] > .5);
    assert.ok(l.exposicao >= .9 && l.exposicao <= 1.2);
    assert.deepEqual(l, LUZ_MICRO[p]);
  }
  assert.equal(LUZ_MICRO.viaduto.cor, "noturno");
  assert.notDeepEqual(LUZ_MICRO.viaduto, LUZ_MICRO.dunas);
});
