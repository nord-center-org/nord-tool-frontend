import { test } from "node:test";
import assert from "node:assert/strict";
import { GOLPE, MARCHAS, golpe, golpeAcerta, ikDoisOssos, pe, queda } from "./animacao.ts";

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

test("IK de dois ossos alcança o alvo e mantém o comprimento dos ossos", () => {
  const raiz = { x: 0, y: 1 }, alvo = { x: 0.3, y: 0.1 };
  for (const dobra of [1, -1] as const) {
    const { meio, ponta } = ikDoisOssos(raiz, alvo, 0.5, 0.5, dobra);
    assert.ok(dist(ponta, alvo) < 1e-6);
    assert.ok(Math.abs(dist(raiz, meio) - 0.5) < 1e-6 && Math.abs(dist(meio, ponta) - 0.5) < 1e-6);
  }
  const a = ikDoisOssos(raiz, alvo, 0.5, 0.5, 1).meio, b = ikDoisOssos(raiz, alvo, 0.5, 0.5, -1).meio;
  assert.ok(dist(a, b) > 0.1, "os dois lados de dobra dão juntas diferentes");
});

test("fora do alcance a perna estica na direção do alvo sem esticar os ossos", () => {
  const { meio, ponta } = ikDoisOssos({ x: 0, y: 0 }, { x: 5, y: 0 }, 0.5, 0.4);
  assert.ok(Math.abs(dist({ x: 0, y: 0 }, meio) - 0.5) < 1e-6 && Math.abs(dist(meio, ponta) - 0.4) < 1e-6);
  assert.ok(ponta.x > 0.89 && Math.abs(ponta.y) < 0.05);
});

test("andando há sempre um pé no chão; correndo há fase de voo", () => {
  let semApoioAndando = 0, semApoioCorrendo = 0;
  for (let i = 0; i < 400; i++) {
    const t = i / 200;
    if (!pe("andar", t, 0).apoiado && !pe("andar", t, 1).apoiado) semApoioAndando++;
    if (!pe("correr", t, 0).apoiado && !pe("correr", t, 1).apoiado) semApoioCorrendo++;
  }
  assert.equal(semApoioAndando, 0);
  assert.ok(semApoioCorrendo > 0);
});

test("pé de apoio fica no chão do terreno e o ciclo se repete", () => {
  const rampa = (x: number) => 0.2 * x;
  for (let i = 0; i < 100; i++) {
    const p = pe("andar", i / 100, 0, rampa);
    if (p.apoiado) assert.ok(Math.abs(p.y - rampa(p.x)) < 1e-9); else assert.ok(p.y >= rampa(p.x) - 1e-9);
  }
  const c = MARCHAS.correr.ciclo;
  const a = pe("correr", 0.3, 1), b = pe("correr", 0.3 + c, 1);
  assert.equal(a.apoiado, b.apoiado);
  assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9);
});

test("golpe passa pelos quatro tempos em ordem e só acerta no impacto", () => {
  const total = GOLPE.antecipacao + GOLPE.acao + GOLPE.impacto + GOLPE.recuperacao;
  const tempos: string[] = [];
  for (let t = 0; t <= total + 0.05; t += 0.005) { const x = golpe(t).tempo; if (tempos.at(-1) !== x) tempos.push(x); }
  assert.deepEqual(tempos, ["antecipacao", "acao", "impacto", "recuperacao", "fim"]);
  assert.ok(golpe(GOLPE.antecipacao / 2).avanco < 0, "antecipação recua");
  assert.equal(golpeAcerta(GOLPE.antecipacao + GOLPE.acao + 0.01), true);
  assert.equal(golpeAcerta(GOLPE.antecipacao / 2), false);
  assert.equal(golpe(total + 1).avanco, 0);
});

test("queda de morte termina deitada e parada", () => {
  assert.deepEqual(queda(5), { angulo: 90, altura: 0, parado: true });
  assert.equal(queda(0).angulo, 0);
  let anterior = -1;
  for (let t = 0; t < 0.9; t += 0.05) { const q = queda(t); assert.ok(q.angulo >= anterior); anterior = q.angulo; }
});
