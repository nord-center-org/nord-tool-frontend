import assert from "node:assert/strict";
import { test } from "node:test";

import { GRUPOS_NAVEGACAO } from "./navegacao.ts";
import { acharPrograma, agrupar, fraseDe } from "./soNordtool.ts";
import { PROGRAMAS } from "./soNordtoolDados.ts";

test("a revisão tem os quatro grupos e os dois aposentados", () => {
  const g = agrupar(PROGRAMAS);
  assert.deepEqual(g.map(x => x.programas.length), [3, 4, 49, 1]);
  assert.deepEqual(PROGRAMAS.filter(p => p.aposentado).map(p => p.nome).sort(), ["CrystalDiskInfo", "DeskPins"]);
  assert.equal(g[0].programas[0].aposentado, true, "os aposentados vêm primeiro");
  assert.match(fraseDe(PROGRAMAS.find(p => p.nome === "WinRAR")!), /desligado por segurança/);
});

test("toda tela ligada a um programa existe no menu", () => {
  const rotas = new Set(GRUPOS_NAVEGACAO.flatMap(g => g.items.map(i => i.path)));
  for (const p of PROGRAMAS) if (p.rota) assert.ok(rotas.has(p.rota), `${p.nome}: ${p.rota}`);
});

test("busca sem acento e acharPrograma", () => {
  assert.deepEqual(agrupar(PROGRAMAS, "crystal").flatMap(g => g.programas.map(p => p.nome)), ["CrystalDiskInfo", "CrystalDiskMark"]);
  const inst = [{ nome: "WordPad", caminho: "a" }, { nome: "Word", caminho: "b" }, { nome: "Desinstalar Word", caminho: "c" }];
  assert.equal(acharPrograma(inst, "word")?.caminho, "b");
  assert.equal(acharPrograma(inst, "Excel"), null);
  assert.equal(acharPrograma(inst, undefined), null);
});
