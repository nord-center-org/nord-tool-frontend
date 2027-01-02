import { test } from "node:test";
import assert from "node:assert/strict";

import { juntarArea, lerAreasTrabalho, montarArea, nomePrograma } from "./areasTrabalho.ts";
import { DESENHOS } from "./zonasJanela.ts";

test("monta a área só com janelas de programas .exe", () => {
  const d = DESENHOS[0];
  const janelas = [{ id: 1, titulo: "Planilha", programa: "EXCEL.EXE", processo: 9, caminho: "C:\\Office\\EXCEL.EXE" }, { id: 2, titulo: "Sem caminho", programa: "x", processo: 8 }];
  const a = montarArea(" Obra ", d, 1, [1, 2], janelas);
  assert.deepEqual(a, { nome: "Obra", monitor: 1, lugares: [{ zona: d.zonas[0], programa: "C:\\Office\\EXCEL.EXE" }] });
  assert.equal(montarArea("Obra", d, 1, [2], janelas), null);
  assert.equal(nomePrograma("C:\\Office\\EXCEL.EXE"), "EXCEL.EXE");
  const l = juntarArea([{ nome: "Obra", monitor: 0, lugares: [] }, { nome: "Dev", monitor: 0, lugares: [] }], a!);
  assert.deepEqual(l.map(x => [x.nome, x.monitor]), [["Dev", 0], ["Obra", 1]]);
  assert.equal(lerAreasTrabalho([{ nome: "x", monitor: 0, lugares: [{ zona: { x: 0 }, programa: "a" }] }]).length, 0);
  assert.equal(lerAreasTrabalho([a]).length, 1);
});
