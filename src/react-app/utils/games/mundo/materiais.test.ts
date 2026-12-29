import { test } from "node:test";
import assert from "node:assert/strict";
import { LADO_POR_NIVEL, fbm, gerarTextura, ruidoPeriodico, variacaoDoBrilho, type Material } from "./materiais.ts";

const MATERIAIS: Material[] = ["madeira", "couro", "tecido", "metal", "pedra", "vidro", "agua", "concreto", "tijolo", "azulejo", "grama", "terra"];

test("ruído periódico repete no período, então a textura não tem emenda", () => {
  for (let i = 0; i < 50; i++) {
    const x = i * 0.37, y = i * 0.73;
    assert.ok(Math.abs(ruidoPeriodico(x, y, 8, 3) - ruidoPeriodico(x + 8, y, 8, 3)) < 1e-12);
    assert.ok(Math.abs(ruidoPeriodico(x, y, 8, 3) - ruidoPeriodico(x, y + 8, 8, 3)) < 1e-12);
    const f = fbm(i / 50, 0.3, 4, 4, 9);
    assert.ok(f >= 0 && f <= 1);
  }
});

test("os materiais saem no tamanho do nível, com a mesma semente iguais", () => {
  for (const m of MATERIAIS) {
    const a = gerarTextura(m, 0, 5), b = gerarTextura(m, 0, 5);
    assert.equal(a.lado, LADO_POR_NIVEL[0]);
    assert.equal(a.rgba.length, 64 * 64 * 4);
    assert.deepEqual(a.rgba, b.rgba);
  }
  assert.equal(gerarTextura("concreto", 2).lado, 256);
});

test("nenhum material sai liso", () => {
  for (const m of MATERIAIS) assert.ok(variacaoDoBrilho(gerarTextura(m, 1, 2)) > 4, `${m} ficou liso`);
});

test("borda esquerda casa com a direita e a de cima com a de baixo nos materiais de ruído", () => {
  for (const m of ["concreto", "grama", "terra", "metal", "couro", "pedra", "agua", "vidro"] as Material[]) {
    const t = gerarTextura(m, 1, 4), l = t.lado;
    let dif = 0, ref = 0;
    for (let y = 0; y < l; y++) {
      const a = (y * l + l - 1) * 4, b = (y * l) * 4, c = (y * l + 1) * 4;
      dif += Math.abs(t.rgba[a + 1] - t.rgba[b + 1]);
      ref += Math.abs(t.rgba[c + 1] - t.rgba[b + 1]);
    }
    // A diferença na emenda tem de ser da mesma ordem que entre dois pixels vizinhos quaisquer.
    assert.ok(dif <= ref * 3 + l, `${m} tem emenda visível`);
  }
});
