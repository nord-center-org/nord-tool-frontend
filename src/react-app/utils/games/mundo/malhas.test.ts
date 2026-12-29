import { test } from "node:test";
import assert from "node:assert/strict";
import { TRIANGULOS_POR_NIVEL, cabeNoNivel, gerarLods, medirMalha, simplificar, soldarVertices, type Malha } from "./malhas.ts";

/** Esfera UV com triângulos soltos (vértices repetidos), como sai de muitos exportadores. */
function esfera(seg: number): Malha {
  const ponto = (i: number, j: number) => {
    const t = (i / seg) * Math.PI, f = (j / seg) * Math.PI * 2;
    return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)];
  };
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) {
    const q = [ponto(i, j), ponto(i + 1, j), ponto(i + 1, j + 1), ponto(i, j + 1)];
    for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) { const base = pos.length / 3; pos.push(...q[a], ...q[b], ...q[c]); idx.push(base, base + 1, base + 2); }
  }
  return { posicoes: new Float32Array(pos), indices: new Uint32Array(idx) };
}

test("mede vértices, triângulos, bytes e degenerados", () => {
  const m: Malha = { posicoes: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), indices: new Uint32Array([0, 1, 2, 0, 0, 1]) };
  assert.deepEqual(medirMalha(m), { vertices: 3, triangulos: 2, bytes: 36 + 6 * 2, degenerados: 1 });
});

test("soldar junta os repetidos sem perder triângulo de verdade", () => {
  const m = esfera(16);
  const antes = medirMalha(m), depois = medirMalha(soldarVertices(m));
  assert.ok(depois.vertices < antes.vertices / 4, `${antes.vertices} -> ${depois.vertices}`);
  // Os polos viram leques: os triângulos que encostam no polo ficam degenerados e saem.
  assert.ok(depois.triangulos >= antes.triangulos - 2 * 16 && depois.degenerados === 0);
});

test("simplificar cabe no orçamento do nível e mantém a forma", () => {
  const m = esfera(160); // 51 200 triângulos
  assert.equal(cabeNoNivel(m, 1).cabe, false);
  const { malha, celula } = simplificar(m, TRIANGULOS_POR_NIVEL[1]);
  const p = medirMalha(malha);
  assert.ok(p.triangulos <= TRIANGULOS_POR_NIVEL[1] && p.triangulos > TRIANGULOS_POR_NIVEL[1] / 4, `${p.triangulos} triângulos`);
  assert.ok(celula > 0);
  for (let i = 0; i < malha.posicoes.length; i += 3) {
    const r = Math.hypot(malha.posicoes[i], malha.posicoes[i + 1], malha.posicoes[i + 2]);
    assert.ok(r > 0.9 && r < 1.01, "os vértices continuam perto da superfície");
  }
});

test("malha que já cabe só é soldada", () => {
  const m = esfera(8);
  const r = simplificar(m, TRIANGULOS_POR_NIVEL[3]);
  assert.equal(r.celula, 0);
  assert.deepEqual(medirMalha(r.malha), medirMalha(soldarVertices(m)));
});

test("LOD: cada nível cabe no seu orçamento e o nível de cima nunca tem menos triângulos", () => {
  const lods = gerarLods(esfera(120));
  const t = ([0, 1, 2, 3] as const).map(n => medirMalha(lods[n]).triangulos);
  t.forEach((v, n) => assert.ok(v <= TRIANGULOS_POR_NIVEL[n as 0 | 1 | 2 | 3]));
  assert.ok(t.every((v, i) => i === 0 || v >= t[i - 1]), t.join(" "));
});
