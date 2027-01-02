import { test } from "node:test";
import assert from "node:assert/strict";
import { alvoDoToque, moverToqueDireto } from "./toqueDireto.ts";
import { CONFIG_PADRAO, validarConfig } from "./configControles.ts";
import { encaixarQuadro } from "../../components/games/motor2d/laco.ts";

test("toque direto: metade move, a outra tem A embaixo e B em cima; canhoto troca as metades", () => {
  assert.equal(alvoDoToque(100, 500, 800, 600), "movimento");
  assert.equal(alvoDoToque(600, 500, 800, 600), "a");
  assert.equal(alvoDoToque(600, 100, 800, 600), "b");
  assert.equal(alvoDoToque(100, 500, 800, 600, true), "a");
  assert.equal(alvoDoToque(600, 500, 800, 600, true), "movimento");
});

test("toque direto: o analógico nasce no dedo, tem zona morta e chega a 1 no raio", () => {
  const o = { x: 200, y: 300 };
  const parado = moverToqueDireto(o, { x: 203, y: 300 }, 58, "dinamica", 0.12, 1);
  assert.equal(parado.direcao, null, "tremida dentro da zona morta não anda");
  const direita = moverToqueDireto(o, { x: 258, y: 300 }, 58, "dinamica", 0.12, 1);
  assert.equal(direita.direcao, "direita");
  assert.equal(direita.eixoX, 1);
  const longe = moverToqueDireto(o, { x: 400, y: 300 }, 58, "dinamica", 0.12, 1);
  assert.ok(Math.abs(longe.pinoX - 58) < 1e-9, "o pino fica no limite do anel");
  const infinito = moverToqueDireto(o, { x: 400, y: 300 }, 58, "infinita", 0.12, 1);
  assert.ok(infinito.origem.x > o.x, "no infinito a base acompanha o dedo");
  const cima = moverToqueDireto(o, { x: 205, y: 240 }, 58, "dinamica", 0.12, 1);
  assert.equal(cima.direcao, "cima");
});

test("modo de controle: padrão automático e só valores conhecidos entram", () => {
  assert.equal(CONFIG_PADRAO.modo, "auto");
  assert.equal(validarConfig({ modo: "toque" }).modo, "toque");
  assert.equal(validarConfig({ modo: "virtual" }).modo, "virtual");
  assert.equal(validarConfig({ modo: "joystick-magico" }).modo, "auto");
  assert.equal(validarConfig({}).vibrarGamepad, true);
  assert.equal(validarConfig({ vibrarGamepad: false }).vibrarGamepad, false);
});

test("laço: quadros de 60 Hz com oscilação viram exatamente um passo", () => {
  const passo = 1000 / 60;
  for (const dt of [16.4, 16.9, 16.6, 17.1]) assert.equal(encaixarQuadro(dt, passo), passo, `dt ${dt}`);
  assert.equal(encaixarQuadro(8.2, passo), passo / 2, "120 Hz: meio passo");
  assert.equal(encaixarQuadro(33.0, passo), passo * 2, "30 Hz: dois passos");
  assert.equal(encaixarQuadro(6.9, passo), 6.9, "144 Hz fica com o tempo real");
  // Com o encaixe, 600 quadros oscilando rodam 600 passos, um por quadro, sem quadro vazio.
  let acumulado = 0, vazios = 0, passos = 0;
  for (let i = 0; i < 600; i++) {
    acumulado += encaixarQuadro(i % 2 ? 16.3 : 17.0, passo);
    let n = 0;
    while (acumulado >= passo - 1e-6) { acumulado -= passo; n++; }
    if (n === 0) vazios++;
    passos += n;
  }
  assert.equal(vazios, 0);
  assert.equal(passos, 600);
});
