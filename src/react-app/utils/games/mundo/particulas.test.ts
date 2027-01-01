import { test } from "node:test";
import assert from "node:assert/strict";
import { FLOATS_POR_PARTICULA, LIMITE_POR_NIVEL, PRESETS, SistemaParticulas, presetValido, quantidadeNoNivel } from "./particulas.ts";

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

test("escrever enche o buffer reaproveitado com o mesmo que ler devolve", () => {
  const sis = new SistemaParticulas(1, 3);
  sis.disparar(PRESETS.faisca, [1, 2, 3], 1);
  sis.passo(0.05);
  const saida = new Float32Array(LIMITE_POR_NIVEL[3] * FLOATS_POR_PARTICULA);
  const n = sis.escrever(saida);
  assert.equal(n, sis.quantidade);
  for (let i = 0; i < n; i++) {
    const p = sis.ler(i), w = i * FLOATS_POR_PARTICULA;
    assert.deepEqual([...saida.subarray(w, w + 8)], [p.x, p.y, p.z, p.tamanho, p.opacidade, ...p.cor].map(Math.fround));
  }
  // Buffer pequeno: escreve só o que cabe.
  assert.equal(sis.escrever(new Float32Array(FLOATS_POR_PARTICULA * 2)), Math.min(2, n));
});

test("direção zero não gera NaN, preset quebrado não dispara e passo inválido é ignorado", () => {
  const sis = new SistemaParticulas(2, 9);
  sis.disparar({ ...PRESETS.poeira, direcao: [0, 0, 0] }, [0, 0, 0], 2);
  sis.passo(0.1);
  for (let i = 0; i < sis.quantidade; i++) assert.ok(Number.isFinite(sis.ler(i).x) && Number.isFinite(sis.ler(i).y));
  assert.equal(presetValido({ ...PRESETS.poeira, vida: [Number.NaN, 1] }), false);
  assert.equal(sis.disparar({ ...PRESETS.poeira, velocidade: [1, Infinity] }, [0, 0, 0], 2), 0);
  const antes = sis.ler(0);
  sis.passo(Number.NaN); sis.passo(-1); sis.passo(Infinity);
  assert.deepEqual(sis.ler(0), antes);
});

test("emissão lotada tira as partículas com menos vida, numa passada só", () => {
  const sis = new SistemaParticulas(0, 5);
  sis.disparar(PRESETS.fumaca, [0, 0, 0], 3);
  while (sis.quantidade < LIMITE_POR_NIVEL[0]) sis.disparar(PRESETS.fumaca, [0, 0, 0], 3);
  const vidaMinimaAntes = Math.min(...Array.from({ length: sis.quantidade }, (_, i) => sis.ler(i).opacidade));
  sis.disparar(PRESETS.explosao, [0, 0, 0], 3);
  assert.equal(sis.quantidade, LIMITE_POR_NIVEL[0]);
  // As que sobraram da fumaça são as de mais vida: nenhuma ficou abaixo do mínimo de antes.
  for (let i = 0; i < sis.quantidade; i++) assert.ok(sis.ler(i).opacidade >= vidaMinimaAntes);
});

test("preset com parte decorativa inválida e cores não finitas não disparam", () => {
  const sis = new SistemaParticulas(2, 4);
  assert.equal(presetValido({ ...PRESETS.confete, descartavel: Number.NaN }), false);
  assert.equal(presetValido({ ...PRESETS.confete, descartavel: 1.5 }), false);
  assert.equal(sis.disparar(PRESETS.confete, [0, 0, 0], 2, [[1, Number.NaN, 0]]), 0);
  assert.ok(sis.disparar(PRESETS.confete, [0, 0, 0], 2, [[1, 0, 0], [0, 0, 1]]) > 0);
  for (const p of Object.values(PRESETS)) assert.equal(presetValido(p), true);
});

test("a seleção do corte acha as de menos vida com valores repetidos", () => {
  const sis = new SistemaParticulas(0, 11);
  const igual = { ...PRESETS.poeira, vida: [1, 1] as [number, number], quantidade: 150, descartavel: 0 };
  sis.disparar(igual, [0, 0, 0], 3);
  sis.disparar(PRESETS.faisca, [0, 0, 0], 3);
  assert.equal(sis.quantidade, LIMITE_POR_NIVEL[0]);
});

test("com vidas misturadas e empate no corte, saem sempre as de menos vida", () => {
  const sis = new SistemaParticulas(0, 2);
  // O tamanho marca cada partícula: 0,1 para vida 2, 0,2 para vida 1 e 0,5 para as de vida 5.
  const uma = (vida: number, tamanho: number) => ({ ...PRESETS.poeira, quantidade: 1, descartavel: 0, vida: [vida, vida] as [number, number], tamanho: [tamanho, tamanho] as [number, number] });
  // As duas de vida 2 entram antes da de vida 1, para uma passada única tirar as de 2 primeiro.
  sis.disparar(uma(2, 0.1), [0, 0, 0], 3); sis.disparar(uma(2, 0.1), [0, 0, 0], 3); sis.disparar(uma(1, 0.2), [0, 0, 0], 3);
  while (sis.quantidade < LIMITE_POR_NIVEL[0]) sis.disparar(uma(5, 0.5), [0, 0, 0], 3);
  sis.disparar({ ...uma(5, 0.5), quantidade: 2 }, [0, 0, 0], 3);
  assert.equal(sis.quantidade, LIMITE_POR_NIVEL[0]);
  const conta = (tamanho: number) => Array.from({ length: sis.quantidade }, (_, i) => sis.ler(i).tamanho).filter(t => Math.abs(t - tamanho) < 1e-6).length;
  assert.equal(conta(0.2), 0, "a de vida 1 tinha de sair");
  assert.equal(conta(0.1), 1, "das duas de vida 2, sai só uma");
});

test("qualidade invalida usa o limite minimo sem gerar NaN", () => {
  for (const valor of [-1, 4, 1.5, NaN, Infinity, null, "2"] as unknown as (0 | 1 | 2 | 3)[]) {
    const s = new SistemaParticulas(valor, 7);
    assert.equal(s.limiteAtual, LIMITE_POR_NIVEL[0]);
    for (const p of Object.values(PRESETS)) {
      assert.equal(quantidadeNoNivel(p, valor), quantidadeNoNivel(p, 0));
      assert.ok(s.disparar(p, [0, 0, 0], valor) > 0);
    }
    s.mudarNivel(3);
    for (let i = 0; i < 50; i++) s.disparar(PRESETS.explosao, [1, 2, 3], 3);
    s.mudarNivel(valor);
    assert.equal(s.quantidade, LIMITE_POR_NIVEL[0]);
    const buffer = new Float32Array(s.capacidade * FLOATS_POR_PARTICULA);
    assert.equal(s.escrever(buffer), LIMITE_POR_NIVEL[0]);
    assert.ok(buffer.every(Number.isFinite));
  }
});
