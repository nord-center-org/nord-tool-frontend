import { test } from "node:test";
import assert from "node:assert/strict";
import { TRIANGULOS_POR_NIVEL, cabeNoNivel, gerarLods, medirMalha, recalcularNormais, simplificar, soldarVertices, type Malha } from "./malhas.ts";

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
  // Quarto ponto na mesma linha de 0 e 1: o triângulo 0, 1, 3 tem área zero e conta como degenerado.
  const m: Malha = { posicoes: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 2, 0, 0]), indices: new Uint32Array([0, 1, 2, 0, 0, 1, 0, 1, 3]) };
  assert.deepEqual(medirMalha(m), { vertices: 4, triangulos: 3, bytes: 48 + 9 * 4, bytesComIndice16: 48 + 9 * 2, degenerados: 2 });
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
  const { malhas: lods, cabe } = gerarLods(esfera(120));
  assert.deepEqual(cabe, { 0: true, 1: true, 2: true, 3: true });
  const t = ([0, 1, 2, 3] as const).map(n => medirMalha(lods[n]).triangulos);
  t.forEach((v, n) => assert.ok(v <= TRIANGULOS_POR_NIVEL[n as 0 | 1 | 2 | 3]));
  assert.ok(t.every((v, i) => i === 0 || v >= t[i - 1]), t.join(" "));
});

/** Várias esferas separadas, para a busca da grade não ser monotônica por sorte. */
function esferasSoltas(qtd: number, seg: number): Malha {
  const pos: number[] = [], idx: number[] = [];
  for (let k = 0; k < qtd; k++) {
    const e = esfera(seg), base = pos.length / 3;
    for (let i = 0; i < e.posicoes.length; i += 3) pos.push(e.posicoes[i] * (0.2 + 0.1 * k) + k * 7, e.posicoes[i + 1], e.posicoes[i + 2] * 0.5);
    for (const i of e.indices) idx.push(base + i);
  }
  return { posicoes: new Float32Array(pos), indices: new Uint32Array(idx) };
}

test("LOD com formas desconexas fica em ordem, e orçamento baixo não vira malha vazia", () => {
  const { malhas: lods } = gerarLods(esferasSoltas(9, 70));
  const t = ([0, 1, 2, 3] as const).map(n => medirMalha(lods[n]).triangulos);
  assert.ok(t.every((v, i) => (i === 0 || v >= t[i - 1]) && v <= TRIANGULOS_POR_NIVEL[i as 0 | 1 | 2 | 3] && v > 0), t.join(" "));
  // Cubo com meta 1: não dá para caber sem sumir. Volta com forma e avisa.
  const cubo: Malha = {
    posicoes: new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1]),
    indices: new Uint32Array([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 2, 3, 7, 2, 7, 6, 1, 2, 6, 1, 6, 5, 0, 4, 7, 0, 7, 3]),
  };
  const r = simplificar(cubo, 1);
  assert.equal(r.cabe, false);
  assert.ok(medirMalha(r.malha).triangulos > 0);
  assert.throws(() => simplificar(cubo, 0));
  // Uma malha com mais faces soltas do que o nível 0 aguenta, sem como reduzir sem sumir, avisa por nível.
  const pontas: number[] = [], faces: number[] = [];
  for (let k = 0; k < 2500; k++) { const b = pontas.length / 3; pontas.push(k * 10, 0, 0, k * 10 + 1, 0, 0, k * 10, 1, 0); faces.push(b, b + 1, b + 2); }
  const soltas = gerarLods({ posicoes: new Float32Array(pontas), indices: new Uint32Array(faces) });
  assert.equal(soltas.cabe[3], true);
  assert.equal(soltas.cabe[0], medirMalha(soltas.malhas[0]).triangulos <= TRIANGULOS_POR_NIVEL[0]);
  assert.throws(() => simplificar(cubo, Number.NaN));
});

test("plano de frente e verso continua com as duas faces, e malha com atributos é recusada", () => {
  const plano: Malha = { posicoes: new Float32Array([0, 0, 0, 1, 0, 0, 0, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 1, 1, 2, 0]) };
  // 0,1,2 e 1,2,0 são o mesmo triângulo; 0,2,1 é o verso.
  assert.equal(medirMalha(soldarVertices(plano)).triangulos, 2);
  const comUv = { ...plano, uv: new Float32Array(6) } as Malha;
  assert.throws(() => soldarVertices(comUv), /atributos/);
  assert.throws(() => simplificar(comUv, 10), /atributos/);
});

test("normais recalculadas ficam alinhadas com o raio da esfera depois de simplificar", () => {
  const { malha } = simplificar(esfera(60), 2000);
  const n = recalcularNormais(malha);
  for (let i = 0; i < n.length; i += 3) {
    const p = [malha.posicoes[i], malha.posicoes[i + 1], malha.posicoes[i + 2]], r = Math.hypot(p[0], p[1], p[2]);
    const cos = (n[i] * p[0] + n[i + 1] * p[1] + n[i + 2] * p[2]) / r;
    assert.ok(Math.abs(cos) > 0.8, `normal torta: ${cos}`);
  }
});
