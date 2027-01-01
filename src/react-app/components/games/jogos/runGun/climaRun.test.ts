import assert from "node:assert/strict";
import test from "node:test";
import { CLIMAS_RUN, pixelsNuvemRun, NUVEM_LARGURA_RUN as w, NUVEM_ALTURA_RUN as h } from "./climaRun.ts";
import { SETORES_RUN } from "../../../../utils/games/runGun.ts";

test("1945: clima e luz distintos em todos os três setores", () => {
  assert.deepEqual(Object.keys(CLIMAS_RUN), [...SETORES_RUN]);
  assert.equal(new Set(Object.values(CLIMAS_RUN).map(x => x.seed)).size, 3);
  assert.equal(new Set(Object.values(CLIMAS_RUN).map(x => x.sol)).size, 3);
  for (const c of Object.values(CLIMAS_RUN)) assert.ok(c.intensidade > 0 && c.ambiente > 0 && c.exposicao > 0);
});

test("1945: nuvens autorais determinísticas, volume irregular e bordas transparentes", () => {
  for (const setor of SETORES_RUN) {
    const a = pixelsNuvemRun(setor, 0), b = pixelsNuvemRun(setor, 1);
    assert.equal(a.length, w * h * 4);
    assert.deepEqual(a, pixelsNuvemRun(setor, 0));
    assert.notDeepEqual(a, b);
    assert.notDeepEqual(a, pixelsNuvemRun(setor, 2));
    assert.notDeepEqual(b, pixelsNuvemRun(setor, 3));
    const alfas = a.filter((_, i) => i % 4 === 3);
    assert.ok(alfas.some(x => x > 130));
    assert.ok(new Set(alfas).size > 25);
    assert.ok(alfas.slice(0, w).every(x => x === 0));
    assert.ok(alfas.slice(-w).every(x => x === 0));
  }
  assert.notDeepEqual(pixelsNuvemRun("costa", 0), pixelsNuvemRun("ferrovia", 0));
});
