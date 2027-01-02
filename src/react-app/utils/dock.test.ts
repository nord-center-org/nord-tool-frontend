import assert from "node:assert/strict";
import { test } from "node:test";

import { MAX_FIXADOS, alternarFixado, chaveDock, guardarFixados, guardarNomeGrupo, lerFixados, lerNomeGrupo, mover, sigla } from "./dock.ts";

const p = (n: string) => ({ nome: n, caminho: `C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\\${n}.lnk` });

test("fixa, solta e respeita o limite", () => {
  let l = alternarFixado([], p("Excel"));
  assert.ok(Array.isArray(l) && l.length === 1);
  l = alternarFixado(l as never, { ...p("Excel"), caminho: p("Excel").caminho.toUpperCase() });
  assert.deepEqual(l, []);
  const cheia = Array.from({ length: MAX_FIXADOS }, (_, i) => p(`P${i}`));
  assert.equal(typeof alternarFixado(cheia, p("Outro")), "string");
});

test("lê só atalhos do menu, sem repetir, e guarda por conta", () => {
  const mem = new Map<string, string>();
  const loja = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  guardarFixados(loja, 7, [p("Word"), p("Word"), { nome: "x", caminho: "C:\\x.exe" }]);
  assert.deepEqual(lerFixados(loja, 7), [p("Word")]);
  assert.deepEqual(lerFixados(loja, 8), []);
  mem.set(chaveDock(9), "{quebrado");
  assert.deepEqual(lerFixados(loja, 9), []);
});

test("move de lugar e monta a sigla", () => {
  assert.deepEqual(mover([p("A"), p("B"), p("C")], 0, 1).map(x => x.nome), ["B", "A", "C"]);
  assert.deepEqual(mover([p("A")], 0, -1).map(x => x.nome), ["A"]);
  assert.equal(sigla("Microsoft Excel"), "ME");
  assert.equal(sigla("AutoCAD 2024"), "A2");
  assert.equal(sigla("zoom"), "ZO");
});

test("cada grupo guarda os seus programas e o seu nome", () => {
  const mem = new Map<string, string>();
  const loja = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  guardarFixados(loja, 7, [p("Revit")], 2);
  assert.deepEqual(lerFixados(loja, 7, 2), [p("Revit")]);
  assert.deepEqual(lerFixados(loja, 7), []);
  assert.equal(lerNomeGrupo(loja, 7, 2), "Grupo 2");
  guardarNomeGrupo(loja, 7, 2, "  Projetos  ");
  assert.equal(lerNomeGrupo(loja, 7, 2), "Projetos");
  assert.notEqual(chaveDock(7), chaveDock(7, 1));
});
