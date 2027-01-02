import assert from "node:assert/strict";
import { test } from "node:test";

import { ALTURA_MAXIMA, assinaturas, planoDaJuncao, sobreposicao, MAX_PASSOS, deveParar, fraseDoFim } from "./capturaRolagem.ts";

/** Uma "página" alta de listras com texto fictício; cada linha tem um padrão próprio. */
function pagina(altura: number, largura = 60): Uint8ClampedArray {
  const px = new Uint8ClampedArray(largura * altura * 4);
  for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) {
    const i = (y * largura + x) * 4;
    let r = Math.imul((y + 1) * 73856093 ^ ((x >> 3) + 1) * 19349663, 0x9e3779b1);
    r ^= r >>> 15; r = Math.imul(r, 0x85ebca6b); r ^= r >>> 13;
    const v = y % 9 !== 0 && (r & 3) === 0 ? 20 : 240;
    px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255;
  }
  return px;
}
const recorte = (px: Uint8ClampedArray, largura: number, de: number, ate: number) => px.slice(de * largura * 4, ate * largura * 4);

test("acha o trecho repetido entre duas capturas da mesma página rolada", () => {
  const p = pagina(500);
  const a = assinaturas(recorte(p, 60, 0, 300), 60, 300);
  const b = assinaturas(recorte(p, 60, 220, 500), 60, 280);
  assert.equal(sobreposicao(a, b), 80);
});

test("sem trecho em comum devolve 0", () => {
  const p = pagina(900);
  const a = assinaturas(recorte(p, 60, 0, 200), 60, 200);
  const b = assinaturas(recorte(p, 60, 400, 600), 60, 200);
  assert.equal(sobreposicao(a, b), 0);
});

test("áreas lisas não contam como trecho em comum", () => {
  const liso = new Uint8ClampedArray(60 * 200 * 4).fill(255);
  const a = assinaturas(liso, 60, 200), b = assinaturas(liso, 60, 200);
  assert.equal(sobreposicao(a, b), 0);
});

test("planoDaJuncao respeita a altura máxima", () => {
  assert.deepEqual(planoDaJuncao(300, 280, 80), { y: 300, corte: 80, altura: 500 });
  assert.equal(planoDaJuncao(ALTURA_MAXIMA, 100, 0), null);
});

test("rolagem automática: para no fim da página ou no limite de passos", () => {
  assert.equal(deveParar(1000, 1004, 3), "fim-da-pagina");
  assert.equal(deveParar(1000, 1600, 3), null);
  assert.equal(deveParar(1000, 1600, MAX_PASSOS), "limite");
  assert.match(fraseDoFim("fim-da-pagina", 1), /1 passo\./);
  assert.match(fraseDoFim("parado", 5), /5 passos/);
  assert.match(fraseDoFim("limite", MAX_PASSOS), /Juntar a próxima embaixo/);
});
