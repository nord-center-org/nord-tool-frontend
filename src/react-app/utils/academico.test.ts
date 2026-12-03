import { test } from "node:test";
import assert from "node:assert/strict";

import { diasAte, lerGrade, materiaisDaMateria, nomeDoSemestre, porSemestre, rotuloPrazo, separarAvaliacoes } from "./academico.ts";

test("lê a grade colada com cabeçalhos de semestre, professor e repetidas", () => {
  const g = lerGrade(`1º semestre
- Cálculo I - Prof. Ana Lima
• Física I; João
Desenho Técnico

Semestre 2
1. Cálculo II | Profa. Ana Lima
Estatística\t3
Cálculo I - Ana
3° período:
Resistência dos Materiais`);
  assert.deepEqual(g.map(m => [m.nmMateria, m.nmProfessor, m.nrSemestre]), [
    ["Cálculo I", "Ana Lima", 1],
    ["Física I", "João", 1],
    ["Desenho Técnico", null, 1],
    ["Cálculo II", "Ana Lima", 2],
    ["Estatística", null, 3],
    ["Cálculo I", "Ana", 2],
    ["Resistência dos Materiais", null, 3],
  ]);
  assert.deepEqual(lerGrade("Psicologia Geral\npsicologia geral\n\n"), [{ nmMateria: "Psicologia Geral", nmProfessor: null, nrSemestre: null }]);
  assert.equal(lerGrade("Ética - 25")[0].nrSemestre, null, "semestre fora de 1..20 não vale");
});

test("agrupa por semestre na ordem, sem semestre no fim", () => {
  const m = (nmMateria: string, nrSemestre: number | null, nrOrdem: number) => ({ nmMateria, nrSemestre, nrOrdem });
  const g = porSemestre([m("B", 2, 2), m("Livre", null, 9), m("A", 2, 1), m("X", 1, 5)]);
  assert.deepEqual(g.map(x => [x.semestre, x.materias.map(y => y.nmMateria)]), [[1, ["X"]], [2, ["A", "B"]], [null, ["Livre"]]]);
  assert.equal(nomeDoSemestre(3), "3º semestre");
  assert.equal(nomeDoSemestre(null), "Sem semestre");
});

test("prazos e separação entre próximas e passadas", () => {
  assert.equal(diasAte("2026-12-10", "2026-12-03"), 7);
  assert.equal(diasAte("2027-01-01", "2026-12-31"), 1);
  assert.deepEqual(["2026-12-03", "2026-12-04", "2026-12-02", "2026-12-09", "2026-11-30"].map(d => rotuloPrazo(d, "2026-12-03")),
    ["hoje", "amanhã", "ontem", "em 6 dias", "há 3 dias"]);
  const a = (id: number, dtAvaliacao: string, nmHorario: string | null, nmStatusCronograma: string | null = "pendentes") => ({ id, dtAvaliacao, nmHorario, nmStatusCronograma });
  const { proximas, passadas } = separarAvaliacoes([a(1, "2026-12-10", null), a(2, "2026-12-03", "19:00"), a(3, "2026-12-03", "08:00"),
    a(4, "2026-12-01", null), a(5, "2026-12-20", null, "finalizada")], "2026-12-03");
  assert.deepEqual(proximas.map(x => x.id), [3, 2, 1]);
  assert.deepEqual(passadas.map(x => x.id), [5, 4]);
});

test("material da matéria vem do Bloco de notas pela etiqueta", () => {
  const l = materiaisDaMateria(
    [{ id: 1, nmTitulo: "Cálculo I", cdCor: "#000", dhAlteracao: "2026-12-01T10:00", idMateria: 7 }, { id: 2, nmTitulo: "Outro", cdCor: "#000", dhAlteracao: "2026-12-02", idMateria: null }],
    [{ id: 9, cdTipo: "PLANILHA", nmTitulo: "Notas", cdCor: "#0a0", dhAlteracao: "2026-12-03T09:00", idMateria: 7 }],
    7);
  assert.deepEqual(l.map(x => [x.tipo, x.id]), [["PLANILHA", 9], ["CADERNO", 1]]);
});
