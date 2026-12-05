import { test } from "node:test";
import assert from "node:assert/strict";
import { classeBotao, classeSegmento } from "./estiloBotao.ts";

test("botão normal tem 40px e o raio do padrão", () => {
  const c = classeBotao({ variante: "primaria" });
  assert.match(c, /\bh-10\b/);
  assert.match(c, /\brounded-xl\b/);
  assert.match(c, /\bbg-blue-600\b/);
});

test("botão só com ícone é quadrado", () => {
  assert.match(classeBotao({ soIcone: true }), /\bh-10 w-10\b/);
  assert.match(classeBotao({ soIcone: true, tamanho: "compacto" }), /\bh-8 w-8\b/);
  assert.doesNotMatch(classeBotao({ soIcone: true }), /\bpx-4\b/);
});

test("cada variante tem a sua cor e o largo ocupa a linha toda", () => {
  assert.match(classeBotao({ variante: "perigo" }), /\bbg-red-600\b/);
  assert.match(classeBotao({ variante: "fantasma" }), /hover:bg-slate-100/);
  assert.match(classeBotao({ largo: true }), /\bw-full\b/);
  assert.doesNotMatch(classeBotao(), /\bw-full\b/);
});

test("segmento ativo fica azul e o inativo fica neutro", () => {
  assert.match(classeSegmento(true), /\bbg-blue-600\b/);
  assert.match(classeSegmento(false), /\bbg-white\b/);
  assert.doesNotMatch(classeSegmento(false), /\bbg-blue-600\b/);
});
