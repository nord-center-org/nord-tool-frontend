import { test } from "node:test";
import assert from "node:assert/strict";

import { idade, lerGrupos, lerResultadoLimpeza, marcaveisDoGrupo, totalMarcado } from "./limpezaTemporarios.ts";

const bruto = [{
  id: "temp", nome: "Temporários", explicacao: "x", pasta: "C:\\T", bytes: 300, cortado: false,
  itens: [
    { caminho: "C:\\T\\a", nome: "a", pasta: true, bytes: 200, arquivos: 4, horas: 100, recente: false },
    { caminho: "C:\\T\\b.tmp", nome: "b.tmp", pasta: false, bytes: 100, arquivos: 1, horas: 2, recente: true },
    { nome: "sem caminho" },
  ],
}, { nome: "sem id" }];

test("lê os grupos do Exe, descarta o que não tem caminho e trata o recente como fora", () => {
  const g = lerGrupos(bruto);
  assert.equal(g.length, 1);
  assert.equal(g[0].itens.length, 2);
  assert.deepEqual(marcaveisDoGrupo(g[0]), ["C:\\T\\a"]);
  assert.equal(lerGrupos(null).length, 0);
  assert.equal(lerGrupos([{ id: "x", itens: [{ caminho: "C:\\y" }] }])[0].itens[0].recente, true);
});

test("o total só conta o que está marcado e pode sair", () => {
  const g = lerGrupos(bruto);
  assert.deepEqual(totalMarcado(g, new Set(["C:\\T\\a", "C:\\T\\b.tmp"])), { itens: 1, bytes: 200 });
  assert.deepEqual(totalMarcado(g, new Set()), { itens: 0, bytes: 0 });
});

test("resultado e idade em palavras", () => {
  assert.deepEqual(lerResultadoLimpeza({ enviados: 2, bytes: 10, falhas: ["x", 3] }), { enviados: 2, bytes: 10, falhas: ["x"] });
  assert.deepEqual(lerResultadoLimpeza(undefined), { enviados: 0, bytes: 0, falhas: [] });
  assert.equal(idade(30), "há 30 h");
  assert.equal(idade(24 * 10), "há 10 dias");
  assert.equal(idade(24 * 90), "há 3 meses");
});
