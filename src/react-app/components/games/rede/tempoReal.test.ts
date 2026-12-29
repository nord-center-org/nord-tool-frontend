import test from "node:test";
import assert from "node:assert/strict";
import { BufferInterpolacao, Predicao, misturarNumero } from "./tempoReal.ts";

test("interpola 100 ms no passado e segura as pontas", () => {
  const b = new BufferInterpolacao(misturarNumero);
  assert.equal(b.em(0), null);
  b.receber(1000, 0); b.receber(1050, 10); b.receber(1100, 20);
  assert.equal(b.em(1000), 0, "antes da primeira");
  assert.equal(b.em(1125), 5);
  assert.equal(b.em(1175), 15);
  assert.equal(b.em(1300), 20, "sem pacote novo, segura o último");
  b.receber(1080, 999);
  assert.equal(b.em(1300), 20, "pacote velho não entra");
});

test("pacote atrasado não faz pular", () => {
  const b = new BufferInterpolacao(misturarNumero, 100);
  b.receber(0, 0); b.receber(50, 5);
  assert.equal(b.em(150), 5);
  b.receber(200, 20);
  assert.equal(b.em(225), 12.5);
});

test("predição com reconciliação refaz só o que o host não viu", () => {
  const p = new Predicao<number, number>(0, (x, dx) => x + dx);
  const t1 = p.aplicar(1); p.aplicar(1); p.aplicar(1);
  assert.equal(p.atual, 3);
  // O host confirmou o tick 1, mas com uma colisão: ficou em 0,5.
  const erro = p.reconciliar(0.5, t1, (a, b) => Math.abs(a - b));
  assert.equal(p.atual, 2.5);
  assert.equal(erro, 0.5);
  assert.equal(p.naoConfirmadas, 2);
  p.reconciliar(2.5, 3);
  assert.equal(p.naoConfirmadas, 0);
  assert.equal(p.atual, 2.5);
});
