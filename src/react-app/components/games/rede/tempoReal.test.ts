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
  const r = p.reconciliar(0.5, t1, p.geracao, (a, b) => Math.abs(a - b));
  assert.equal(p.atual, 2.5);
  assert.deepEqual(r, { aceita: true, erro: 0.5, resync: false });
  assert.equal(p.naoConfirmadas, 2);
  p.reconciliar(2.5, 3, p.geracao);
  assert.equal(p.naoConfirmadas, 0);
  assert.equal(p.atual, 2.5);
});

test("confirmação velha, repetida, do futuro ou de outra geração não mexe no estado", () => {
  const p = new Predicao<number, number>(0, (x, dx) => x + dx);
  for (let i = 0; i < 20; i++) p.aplicar(1);
  assert.equal(p.reconciliar(20, 20, p.geracao).aceita, true);
  assert.equal(p.reconciliar(10, 10, p.geracao).aceita, false, "tick 10 depois do 20");
  assert.equal(p.reconciliar(20, 20, p.geracao).aceita, false, "repetida");
  assert.equal(p.reconciliar(99, 21, p.geracao).aceita, false, "do futuro");
  assert.equal(p.reconciliar(1, 1.5, p.geracao).aceita, false, "tick quebrado");
  assert.equal(p.atual, 20, "não voltou para trás");
  const velha = p.geracao;
  p.reiniciar(100);
  p.aplicar(1);
  assert.equal(p.reconciliar(0, 1, velha).aceita, false, "confirmação da sala anterior");
  assert.equal(p.atual, 101);
  assert.equal(p.reconciliar(100, 1, p.geracao).aceita, true);
});

test("perda prolongada que estoura a janela pede resync em vez de prometer o caminho exato", () => {
  const p = new Predicao<number, number>(0, (x, dx) => x + dx);
  for (let i = 0; i < 300; i++) p.aplicar(1);
  const r = p.reconciliar(10, 10, p.geracao);
  assert.equal(r.resync, true);
  assert.equal(p.atual, 10, "fica no estado do host até chegar o completo");
  assert.equal(p.naoConfirmadas, 0);
  p.aplicar(1);
  assert.equal(p.reconciliar(11, 301, p.geracao).resync, false);
});

test("hora não finita não entra no buffer", () => {
  const b = new BufferInterpolacao(misturarNumero);
  b.receber(Number.NaN, 5); b.receber(Infinity, 6);
  assert.equal(b.em(1000), null);
  b.receber(0, 0); b.receber(100, 10);
  assert.equal(b.em(Number.NaN), 10, "agora inválido segura o último");
  assert.ok(Number.isFinite(b.em(150)!));
});
