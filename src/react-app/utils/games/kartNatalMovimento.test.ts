import { test } from "node:test";
import assert from "node:assert/strict";
import { novaPartidaKart } from "./kartNatalEstado.ts";
import { pistaDe, chaoEm } from "./kartNatalPistas.ts";
import { mover } from "./kartNatalMovimento.ts";

function ensaio(altura: number) {
  const e = novaPartidaKart({ modo: "gp", pista: "verde", semente: 93, jogadores: [{ bot: null }] });
  const P = pistaDe(e.pista), idx = Math.floor(0.22 * P.pontos.length), c = e.caixas[0], k = e.karts[0];
  e.passo = 1; e.caixas = [c];
  e.oleos = [{ x: c.x, z: c.z, ate: 100, dono: 1 }];
  e.falsas = [{ x: c.x, z: c.z, ate: 100, dono: 1 }];
  Object.assign(k, { x: c.x, z: c.z, idx, y: chaoEm(P, idx, c.x, c.z) + altura, vel: 0, vy: 0, noAr: altura > 0 });
  mover(e, k, { direcao: null, a: false, b: false });
  return { e, k, c };
}

test("salto alto nao coleta caixas nem aciona oleo ou falsa no solo", () => {
  const { e, k, c } = ensaio(4);
  assert.equal(c.voltaEm, 0); assert.equal(k.item, null);
  assert.equal(e.oleos[0].ate, 100); assert.equal(e.falsas[0].ate, 100);
  assert.equal(k.giroAte, 0);
});

test("caixas continuam acessiveis no salto baixo e oleo apenas no chao", () => {
  const baixo = ensaio(1.4), solo = ensaio(0);
  assert.ok(baixo.k.item); assert.ok(baixo.c.voltaEm > 0);
  assert.equal(baixo.e.oleos[0].ate, 100); assert.equal(baixo.e.falsas[0].ate, 0);
  assert.ok(solo.k.item); assert.equal(solo.e.oleos[0].ate, 0); assert.equal(solo.e.falsas[0].ate, 0);
  assert.ok(solo.k.giroAte > 0);
});
