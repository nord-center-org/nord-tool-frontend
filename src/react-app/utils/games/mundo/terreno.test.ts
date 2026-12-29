import { test } from "node:test";
import assert from "node:assert/strict";
import { alturaEm, apoiarEsfera, caixasSeTocam, caminho, criarRuido, gerarTerreno, gradeAndavel, inclinacaoEm, raioNoTerreno, type Terreno } from "./terreno.ts";

const OPCOES = { semente: 7, tamanho: 32, celula: 1, altura: 6, escala: 0.08 };

test("mesma semente gera o mesmo terreno; outra semente gera outro", () => {
  assert.deepEqual(gerarTerreno(OPCOES).alturas, gerarTerreno(OPCOES).alturas);
  assert.notDeepEqual(gerarTerreno(OPCOES).alturas, gerarTerreno({ ...OPCOES, semente: 8 }).alturas);
  const r = criarRuido(3);
  for (let i = 0; i < 200; i++) { const v = r(i * 0.37, i * 0.91); assert.ok(v >= -1 && v <= 1); }
});

test("altura interpolada bate com os vértices e fica dentro da faixa", () => {
  const t = gerarTerreno(OPCOES);
  assert.ok(Math.abs(alturaEm(t, 5, 9) - t.alturas[9 * 33 + 5]) < 1e-6);
  const max = Math.max(...t.alturas), min = Math.min(...t.alturas);
  for (let i = 0; i < 100; i++) { const h = alturaEm(t, i * 0.31 % 32, i * 0.73 % 32); assert.ok(h >= min - 1e-6 && h <= max + 1e-6); }
  assert.equal(alturaEm(t, -10, -10), t.alturas[0]);
});

test("esfera não atravessa o chão, e a colisão vem só dos números do terreno", () => {
  const t = gerarTerreno(OPCOES);
  const r = apoiarEsfera(t, { x: 10, y: -50, z: 10 }, 0.5);
  assert.equal(r.noChao, true);
  assert.ok(Math.abs(r.centro.y - (alturaEm(t, 10, 10) + 0.5)) < 1e-9);
  assert.equal(apoiarEsfera(t, { x: 10, y: 99, z: 10 }, 0.5).noChao, false);
  assert.equal(caixasSeTocam({ min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } }, { min: { x: 1, y: 1, z: 1 }, max: { x: 2, y: 2, z: 2 } }), true);
  assert.equal(caixasSeTocam({ min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } }, { min: { x: 1.1, y: 0, z: 0 }, max: { x: 2, y: 1, z: 1 } }), false);
});

test("raio de cima para baixo acerta o chão na altura certa e raio para o céu não acerta", () => {
  const t = gerarTerreno(OPCOES);
  const d = raioNoTerreno(t, { x: 12.3, y: 40, z: 7.8 }, { x: 0, y: -1, z: 0 }, 100);
  assert.ok(d !== null && Math.abs(40 - d - alturaEm(t, 12.3, 7.8)) < 1e-4);
  assert.equal(raioNoTerreno(t, { x: 12, y: 40, z: 8 }, { x: 0, y: 1, z: 0 }, 100), null);
});

test("navegação desvia de rampa íngreme e de obstáculo, e sem saída não há caminho", () => {
  // Terreno plano com uma parede de morro na coluna 5, exceto uma passagem na linha 8.
  const tamanho = 10, n = tamanho + 1;
  const alturas = new Float32Array(n * n);
  for (let z = 0; z < n; z++) if (z < 7 || z > 9) { alturas[z * n + 5] = 20; alturas[z * n + 6] = 20; }
  const t: Terreno = { tamanho, celula: 1, alturas };
  assert.ok(inclinacaoEm(t, 5, 2) > 40);
  const g = gradeAndavel(t, 35);
  const rota = caminho(g, tamanho, [1, 1], [9, 1]);
  assert.ok(rota, "deveria achar a passagem");
  assert.ok(rota!.some(([, z]) => z >= 7 && z <= 8), "a rota passa pela passagem");
  assert.ok(rota!.every(([x, z]) => g[z * tamanho + x] === 1));
  const fechada = gradeAndavel(t, 35, [{ min: { x: 4, y: -5, z: 6 }, max: { x: 7, y: 30, z: 9 } }]);
  assert.equal(caminho(fechada, tamanho, [1, 1], [9, 1]), null);
});
