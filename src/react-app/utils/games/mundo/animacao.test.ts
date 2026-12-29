import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GOLPE, INICIO_IMPACTO, MARCHAS, RegistroAcertos, avancarFase, peNaFase, cicloParaVelocidade, cruzouImpacto, golpe, golpeAcerta, ikDoisOssos, pe, queda,
} from "./animacao.ts";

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

test("dano acontece uma vez por golpe, com passo de qualquer tamanho", () => {
  // Saltos variados, inclusive o de 0,19 para 0,27 s que pula a janela visual inteira.
  const sequencias = [[0, 0.19, 0.27, 0.5], [0, 1 / 60, 2 / 60, 0.1, 0.2, 0.21, 0.22, 0.5], [0, 0.05, 0.1, 0.15, 0.2, 0.25]];
  for (const seq of sequencias) {
    let impactos = 0;
    for (let i = 1; i < seq.length; i++) if (cruzouImpacto(seq[i - 1], seq[i])) impactos++;
    assert.equal(impactos, 1, `sequência ${seq.join(",")}`);
  }
  assert.equal(cruzouImpacto(0, Number.NaN), false);
  assert.equal(INICIO_IMPACTO, 0.2);
});

test("registro de acertos não repete dano no replay nem com pacote duplicado", () => {
  const r = new RegistroAcertos(2);
  assert.equal(r.aplicar("golpe-1", "inimigo-a"), true);
  assert.equal(r.aplicar("golpe-1", "inimigo-a"), false);
  assert.equal(r.aplicar("golpe-1", "inimigo-b"), true);
  r.aplicar("golpe-2", "inimigo-a");
  // O ataque mais antigo saiu pelo limite; o recente continua guardado.
  assert.equal(r.aplicar("golpe-2", "inimigo-a"), false);
  // Ids com o caractere que antes separava os dois não se confundem.
  const s = new RegistroAcertos();
  assert.equal(s.aplicar("a|b", "c"), true);
  assert.equal(s.aplicar("a", "b|c"), true);
});

test("com a velocidade do corpo, o pé de apoio fica parado no chão do mundo", () => {
  for (const [marcha, v] of [["andar", 1.4], ["correr", 4.2]] as const) {
    const dt = 1 / 120;
    let anterior: number | null = null;
    let maiorDeslize = 0;
    for (let t = 0; t < 2; t += dt) {
      const p = pe(marcha, t, 0, () => 0, v);
      const xMundo = v * t + p.x;
      if (p.apoiado && anterior !== null) maiorDeslize = Math.max(maiorDeslize, Math.abs(xMundo - anterior));
      anterior = p.apoiado ? xMundo : null;
    }
    assert.ok(maiorDeslize < 1e-6, `${marcha} deslizou ${maiorDeslize}`);
  }
  assert.equal(cicloParaVelocidade("andar", 0), MARCHAS.andar.ciclo);
});

test("acelerando, a fase pela distância mantém o pé de apoio parado no chão", () => {
  const dt = 1 / 120;
  let fase = 0, x = 0, v = 0.5, anterior: number | null = null, maiorDeslize = 0;
  for (let k = 0; k < 480; k++) {
    v = Math.min(4, v + 2 * dt); // acelera de 0,5 a 4 m/s
    const d = v * dt;
    x += d;
    fase = avancarFase("correr", fase, d);
    const p = peNaFase("correr", fase, 1);
    const xMundo = x + p.x;
    if (p.apoiado && anterior !== null) maiorDeslize = Math.max(maiorDeslize, Math.abs(xMundo - anterior));
    anterior = p.apoiado ? xMundo : null;
  }
  assert.ok(maiorDeslize < 1e-6, `deslizou ${maiorDeslize}`);
  assert.equal(avancarFase("andar", 0.3, Number.NaN), 0.3);
});
