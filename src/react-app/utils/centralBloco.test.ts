import assert from "node:assert/strict";
import { test } from "node:test";

import { itensDoBloco } from "./centralBloco.ts";

const cadernos = [{ id: 1, nmTitulo: "Obra Norte", cdCor: "#2563eb", dhAlteracao: "2026-11-10T10:00:00", qtPaginas: 1 }];
const arquivos = [
  { id: 2, cdTipo: "PLANILHA" as const, nmTitulo: "Orçamento", cdCor: "#16a34a", dhAlteracao: "2026-11-10T12:00:00" },
  { id: 3, cdTipo: "DOCUMENTO" as const, nmTitulo: "Ata da reunião", cdCor: "#2563eb", dhAlteracao: "2026-11-09T08:00:00" },
];

test("tudo junto, mais recente primeiro, com o detalhe do caderno", () => {
  const r = itensDoBloco(cadernos, arquivos, "TODOS", "");
  assert.deepEqual(r.map(i => `${i.tipo}:${i.id}`), ["PLANILHA:2", "CADERNO:1", "DOCUMENTO:3"]);
  assert.equal(r[1].detalhe, "1 página");
});

test("filtro por tipo e busca sem acento", () => {
  assert.deepEqual(itensDoBloco(cadernos, arquivos, "PLANILHA", "").map(i => i.id), [2]);
  assert.deepEqual(itensDoBloco(cadernos, arquivos, "TODOS", "orcamento").map(i => i.id), [2]);
  assert.deepEqual(itensDoBloco(cadernos, arquivos, "DOCUMENTO", "obra").length, 0);
});

test("etiqueta da matéria (Acadêmico) aparece e entra na busca", () => {
  const r = itensDoBloco([{ ...cadernos[0], nmMateria: "Cálculo I" }], [{ ...arquivos[0], nmMateria: null }], "TODOS", "calculo");
  assert.deepEqual(r.map(i => [i.id, i.materia]), [[1, "Cálculo I"]]);
});

test("Recentes: abertos por último primeiro, completando com os alterados por último", async () => {
  const { recentesDoBloco, registrarUso, lerUsos } = await import("./centralBloco.ts");
  const itens = [
    { tipo: "CADERNO" as const, id: 1, titulo: "A", cor: "#000", alteracao: "2026-12-01" },
    { tipo: "PLANILHA" as const, id: 1, titulo: "B", cor: "#000", alteracao: "2026-12-03" },
    { tipo: "DOCUMENTO" as const, id: 2, titulo: "C", cor: "#000", alteracao: "2026-12-02" },
    { tipo: "CADERNO" as const, id: 3, titulo: "D", cor: "#000", alteracao: "2026-11-01" },
  ];
  let usos = registrarUso([], "CADERNO", 3, 1);
  usos = registrarUso(usos, "CADERNO", 1, 2);
  usos = registrarUso(usos, "CADERNO", 3, 3);
  usos = registrarUso(usos, "PLANILHA", 99, 4); // apagada: não aparece
  assert.deepEqual(usos.map(u => u.id), [99, 3, 1]);
  assert.deepEqual(recentesDoBloco(itens, usos, 3).map(i => i.titulo), ["D", "A", "B"]);
  assert.deepEqual(recentesDoBloco(itens, [], 2).map(i => i.titulo), ["B", "C"]);
  assert.deepEqual(lerUsos("{x"), []);
  assert.deepEqual(lerUsos(JSON.stringify([{ tipo: "X", id: 1, em: 1 }, { tipo: "CADERNO", id: 2, em: 5 }])), [{ tipo: "CADERNO", id: 2, em: 5 }]);
});
