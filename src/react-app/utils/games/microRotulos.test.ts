import test from "node:test";
import assert from "node:assert/strict";
import { distribuirRotulosMicro } from "./microRotulos.ts";

test("oito nomes cabem sem interseção mesmo quando todos os carros chegam juntos", () => {
  for (const [w, h] of [[390, 844], [844, 390], [1280, 800], [320, 360]]) {
    for (const [x, y] of [[w / 2, h / 2], [0, 0], [w, h]]) {
      const a = Array.from({length: 8}, (_, id) => ({id, x, y, largura: id % 2 === 0 ? 95 : 60, deslocamento: 12}));
      const r = distribuirRotulosMicro(a, w, h, 5, 52);
      assert.equal(r.length, 8); assert.equal(r[0].id, 5);
      assert.deepEqual(r, distribuirRotulosMicro([...a].reverse(), w, h, 5, 52));
      for (const [i, p] of r.entries()) {
        assert.ok(p.px >= p.largura / 2 + 3 && p.px <= w - p.largura / 2 - 3 && p.py >= 65 && p.py <= h - 4);
        assert.ok(r.slice(i + 1).every(q => Math.abs(p.px - q.px) >= (p.largura + q.largura) / 2 + 6 || Math.abs(p.py - q.py) >= 16));
      }
    }
  }
});
test("campo escondido e valores inválidos não geram rótulos fora da área", () => {
  assert.deepEqual(distribuirRotulosMicro([{id: 0, x: 0, y: 0, largura: 20, deslocamento: 10}], 0, 0, 0), []);
  assert.deepEqual(distribuirRotulosMicro([{id: 0, x: NaN, y: 0, largura: 20, deslocamento: 10}], 390, 844, 0), []);
});
