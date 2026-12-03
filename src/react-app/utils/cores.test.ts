import test from "node:test";
import assert from "node:assert/strict";
import { CHAVE_RECENTES, comRecente, gravarRecentes, hexParaRgb, lerRecentes, normalizarHex, rgbParaHex } from "./cores.ts";

test("hexadecimal e RGB vão e voltam", () => {
  assert.equal(normalizarHex("ABC"), "#aabbcc");
  assert.equal(normalizarHex("#1E40AF"), "#1e40af");
  assert.equal(normalizarHex("#12345"), null);
  assert.equal(normalizarHex("verde"), null);
  assert.deepEqual(hexParaRgb("#ff8000"), { r: 255, g: 128, b: 0 });
  assert.equal(rgbParaHex(255, 128, 0), "#ff8000");
  assert.equal(rgbParaHex(300, -5, Number.NaN), "#ff0000");
});

test("cores recentes: a última primeiro, sem repetir, até 10, guardadas no aparelho", () => {
  let l: string[] = [];
  for (let i = 0; i < 12; i++) l = comRecente(l, rgbParaHex(i, 0, 0));
  assert.equal(l.length, 10);
  assert.equal(l[0], "#0b0000");
  l = comRecente(l, "#050000");
  assert.equal(l[0], "#050000");
  assert.equal(l.filter(c => c === "#050000").length, 1);
  assert.deepEqual(comRecente(["#000000"], "xyz"), ["#000000"]);
  const dados = new Map<string, string>();
  const guarda = { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => { dados.set(k, v); } };
  gravarRecentes(guarda, ["#ABCDEF".toLowerCase()]);
  assert.deepEqual(lerRecentes(guarda), ["#abcdef"]);
  dados.set(CHAVE_RECENTES, "{quebrado");
  assert.deepEqual(lerRecentes(guarda), []);
  assert.deepEqual(lerRecentes(undefined), []);
});
