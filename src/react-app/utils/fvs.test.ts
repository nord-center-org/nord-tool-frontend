import { test } from "node:test";
import assert from "node:assert/strict";
import { ciclosIniciados, filtrar, FILTROS_VAZIOS, lerListaFvs, linkValido, resumo, visaoPorCiclo, type FvRegistro } from "./fvs.ts";
import type { ModeloEscadinha } from "./escadinhaCury.ts";

const modelo: ModeloEscadinha = {
  versao: 2, diasPeriodo: 15,
  ciclos: [
    { id: "c1", nome: "Ciclo 1", cor: "#000000", dias: 15, metaPav: 1, metasAtivas: true, atividades: [{ id: "a1", nome: "Fôrma", camada: "estrutura" as never }, { id: "a2", nome: "Armação", camada: "estrutura" as never }] },
    { id: "c2", nome: "Ciclo 2", cor: "#000000", dias: 15, metaPav: 1, metasAtivas: true, atividades: [{ id: "a3", nome: "Desforma", camada: "estrutura" as never }] },
  ],
};

test("ciclo começa com a primeira atividade executada ou em execução, em qualquer lado", () => {
  const r = ciclosIniciados(modelo, 1, {
    "p1|A|a1": { s: "E" }, "p1|B|a2": { s: "X" }, "p2|B|a2": { s: "O" }, "p3|A|a1": { s: "N" }, "p4|A|a3": { s: "V" }, "p5|A|zz": { s: "E" },
  });
  assert.deepEqual(r, [{ idTorre: 1, pavimento: "p1", ciclo: "c1" }, { idTorre: 1, pavimento: "p2", ciclo: "c1" }]);
});

test("lista do Configurar: uma por linha, sem vazios e sem repetir", () => {
  assert.deepEqual(lerListaFvs("FV-01  Armação\n\nfv-01 armação\r\n FV-02 Fôrma "), ["FV-01 Armação", "FV-02 Fôrma"]);
});

let id = 0;
const fv = (p: Partial<FvRegistro>): FvRegistro => ({
  id: ++id, idTorre: 1, nmTorre: "Torre 1", cdPavimento: "p1", cdCiclo: "c1", nmFv: "FV-01", txLink: null, cdStatus: "PENDENTE_CRIAR",
  automatica: true, nmUsuario: null, dhCriacao: "", dhAtualizacao: "", ...p,
});

test("visão por ciclo, resumo e filtros", () => {
  const lista = [
    fv({}), fv({ nmFv: "FV-02", cdStatus: "APROVADA", txLink: "https://x" }), fv({ cdPavimento: "p2" }),
    fv({ cdCiclo: "c2", cdStatus: "CANCELADA" }), fv({ idTorre: 2 }),
  ];
  const v = visaoPorCiclo(lista, 1);
  assert.deepEqual(v.get("p1")?.get("c1"), { total: 2, pendentes: 1, aprovadas: 1 });
  assert.equal(v.get("p1")?.has("c2"), false);
  assert.equal(resumo(lista).PENDENTE_CRIAR, 3);
  assert.equal(filtrar(lista, { ...FILTROS_VAZIOS, idTorre: 1, soPendentes: true }).length, 2);
  assert.equal(filtrar(lista, { ...FILTROS_VAZIOS, busca: "fv-02" }).length, 1);
  assert.ok(linkValido("https://app.snag/fv/1") && linkValido("") && !linkValido("snag/fv"));
});
