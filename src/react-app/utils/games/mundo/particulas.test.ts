import { test } from "node:test";
import assert from "node:assert/strict";
import { LIMITE_POR_NIVEL, PRESETS, SistemaParticulas, quantidadeNoNivel } from "./particulas.ts";

test("os sete efeitos existem e cada nível mais alto mostra pelo menos o mesmo que o anterior", () => {
  assert.deepEqual(Object.keys(PRESETS).sort(), ["agua", "chuva", "confete", "explosao", "faisca", "fumaca", "poeira"]);
  for (const p of Object.values(PRESETS)) {
    const q = ([0, 1, 2, 3] as const).map(n => quantidadeNoNivel(p, n));
    assert.ok(q.every((v, i) => i === 0 || v >= q[i - 1]) && q[0] >= 1);
  }
});

test("o limite do nível nunca é passado, mesmo com muitos disparos", () => {
  const s = new SistemaParticulas(0, 5);
  for (let i = 0; i < 50; i++) s.disparar(PRESETS.explosao, [0, 0, 0], 0);
  assert.equal(s.quantidade, LIMITE_POR_NIVEL[0]);
  s.mudarNivel(3);
  for (let i = 0; i < 100; i++) s.disparar(PRESETS.explosao, [0, 0, 0], 3);
  assert.equal(s.quantidade, LIMITE_POR_NIVEL[3]);
  s.mudarNivel(1);
  assert.equal(s.quantidade, LIMITE_POR_NIVEL[1]);
});

test("faísca sobe primeiro e todas morrem no fim da vida", () => {
  const s = new SistemaParticulas(2, 9);
  s.disparar(PRESETS.faisca, [0, 0, 0], 2);
  for (let i = 0; i < 10; i++) s.passo(1 / 60);
  assert.ok(Array.from({ length: s.quantidade }, (_, i) => s.ler(i).y).some(y => y > 0));
  for (let i = 0; i < 120; i++) s.passo(1 / 60);
  assert.equal(s.quantidade, 0);
});

test("chuva cai, confete usa a paleta e a mesma semente repete o efeito", () => {
  const a = new SistemaParticulas(2, 3), b = new SistemaParticulas(2, 3);
  a.disparar(PRESETS.chuva, [0, 10, 0], 2); b.disparar(PRESETS.chuva, [0, 10, 0], 2);
  a.passo(0.1); b.passo(0.1);
  assert.ok(Array.from({ length: a.quantidade }, (_, i) => a.ler(i).y).every(y => y < 10));
  assert.deepEqual(a.ler(3), b.ler(3));
  const c = new SistemaParticulas(2, 4);
  const paleta: [number, number, number][] = [[1, 0, 0], [0, 1, 0]];
  c.disparar(PRESETS.confete, [0, 0, 0], 2, paleta);
  for (let i = 0; i < c.quantidade; i++) assert.ok(paleta.some(p => p.join() === c.ler(i).cor.join()));
});
