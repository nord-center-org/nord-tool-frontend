import { test } from "node:test";
import assert from "node:assert/strict";

import { achar, codificar, decodificar, detectar, fimDeLinha, linguagem, linhaColuna, paraEditar, paraGravar, recuar, trocarTodos } from "./editorCodigo.ts";

test("codificação: detecta, lê e grava de volta igual", () => {
  const utf8 = new TextEncoder().encode("ação ✓");
  assert.equal(detectar(utf8), "utf-8");
  const bom = codificar("viga", "utf-8-bom").bytes;
  assert.equal(detectar(bom), "utf-8-bom");
  assert.equal(decodificar(bom, "utf-8-bom"), "viga");
  const antigo = Uint8Array.from([0x41, 0xe7, 0xe3, 0x80, 0x93]); // "Açã€“" em Windows-1252
  assert.equal(detectar(antigo), "windows-1252");
  const lido = decodificar(antigo, "windows-1252");
  assert.equal(lido, "Açã€“");
  assert.deepEqual(Array.from(codificar(lido, "windows-1252").bytes), Array.from(antigo));
  const c = codificar("a✓b", "windows-1252");
  assert.deepEqual([Array.from(c.bytes), c.perdidos], [[97, 63, 98], 1]);
  const u16 = codificar("Aé", "utf-16le").bytes;
  assert.equal(detectar(u16), "utf-16le");
  assert.equal(decodificar(u16, "utf-16le"), "Aé");
});

test("fim de linha sai igual ao que entrou", () => {
  const win = "a\r\nb\r\nc";
  assert.equal(fimDeLinha(win), "CRLF");
  assert.equal(fimDeLinha("a\nb"), "LF");
  assert.equal(paraGravar(paraEditar(win), "CRLF"), win);
});

test("achar e trocar", () => {
  assert.deepEqual(achar("Viga V1, viga V2", "viga"), [0, 9]);
  assert.deepEqual(achar("Viga V1, viga V2", "viga", true), [9]);
  assert.deepEqual(achar("aaa", "aa"), [0]);
  assert.deepEqual(trocarTodos("x = 1; x = 2", "x", "y"), { texto: "y = 1; y = 2", trocas: 2 });
  assert.deepEqual(achar("abc", ""), []);
});

test("recuar linhas da seleção, linha e coluna, linguagem", () => {
  const t = "a\nb\nc";
  const r = recuar(t, 2, 5, false);
  assert.equal(r.texto, "a\n  b\n  c");
  assert.deepEqual([r.ini, r.fim], [4, 9]);
  const v = recuar(r.texto, 4, 9, true);
  assert.equal(v.texto, t);
  assert.deepEqual(linhaColuna("ab\ncd", 4), { linha: 2, coluna: 2 });
  assert.equal(linguagem("obra.SQL"), "SQL");
  assert.equal(linguagem("LEIAME"), "Texto");
});
