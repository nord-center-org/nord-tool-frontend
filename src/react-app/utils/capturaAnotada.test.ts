import { test } from "node:test";
import assert from "node:assert/strict";

import {
  Historico, anotacaoValida, caixaEntre, espessura, nomeDaCaptura, pontaDaSeta, pontoNaImagem, proximoNumero, recorteValido, type Anotacao,
} from "./capturaAnotada.ts";

const p = (x: number, y: number) => ({ x, y });

test("a caixa do recorte sai positiva e presa dentro da imagem", () => {
  assert.deepEqual(caixaEntre(p(300, 200), p(100.4, -20), 250, 180), { x: 100, y: 0, w: 150, h: 180 });
  assert.equal(recorteValido(caixaEntre(p(10, 10), p(14, 40), 100, 100)), false);
  assert.equal(recorteValido(caixaEntre(p(10, 10), p(30, 40), 100, 100)), true);
});

test("o ponto da tela vira pixel da imagem, mesmo com a imagem reduzida", () => {
  const mostrada = { left: 50, top: 20, width: 960, height: 540 };
  assert.deepEqual(pontoNaImagem(p(530, 290), mostrada, 1920, 1080), p(960, 540));
  assert.deepEqual(pontoNaImagem(p(0, 0), mostrada, 1920, 1080), p(0, 0));
  assert.deepEqual(pontoNaImagem(p(5000, 5000), mostrada, 1920, 1080), p(1920, 1080));
});

test("a ponta da seta fica atrás da ponta e dos dois lados", () => {
  const [a, b] = pontaDaSeta(p(0, 0), p(100, 0), 20);
  assert.ok(a.x < 100 && b.x < 100);
  assert.ok(Math.abs(a.y + b.y) < 1e-9 && a.y !== b.y);
  assert.equal(espessura(800, 600), 2);
  assert.equal(espessura(3840, 2160), 10);
});

test("números seguem a ordem e anotações vazias não entram", () => {
  const n = (numero: number): Anotacao => ({ tipo: "numero", de: p(0, 0), ate: p(0, 0), cor: "#000", numero });
  assert.equal(proximoNumero([]), 1);
  assert.equal(proximoNumero([n(1), n(3)]), 4);
  assert.equal(anotacaoValida({ tipo: "seta", de: p(0, 0), ate: p(1, 1), cor: "#000" }), false);
  assert.equal(anotacaoValida({ tipo: "retangulo", de: p(0, 0), ate: p(10, 10), cor: "#000" }), true);
  assert.equal(anotacaoValida({ tipo: "texto", de: p(0, 0), ate: p(0, 0), cor: "#000", texto: "  " }), false);
  assert.equal(nomeDaCaptura(new Date(2027, 0, 1, 9, 5, 7)), "captura-2027-01-01-09-05-07.png");
});

test("desfazer e refazer voltam na ordem e novo passo apaga o refazer", () => {
  const h = new Historico<number>(2);
  h.guardar(1); h.guardar(2); h.guardar(3);
  assert.equal(h.desfazer(4), 3);
  assert.equal(h.desfazer(3), 2);
  assert.equal(h.desfazer(2), null);
  assert.equal(h.refazer(2), 3);
  h.guardar(9);
  assert.equal(h.podeRefazer, false);
});
