import { test } from "node:test";
import assert from "node:assert/strict";
import {
  colunasFaltando, filtrar, FILTROS_VAZIOS, indicadores, lerTabela, situacao, sugerirDestino, sugerirDestinos, traduzir, validarModelo, valorCelula,
  type RegistroTreinamento,
} from "./treinamentos.ts";

const reg = (p: Partial<RegistroTreinamento>): RegistroTreinamento => ({
  id: 1, nmFuncionario: "Ana", nmTreinamento: "NR-35", nmFuncao: null, nmEmpresa: null, cdDocumento: null,
  dtTreinamento: "2026-11-01", dtValidade: null, ativo: true, avaliacaoPendente: false, ...p,
});

test("Funcionário e Colaborador caem no mesmo destino", () => {
  assert.equal(sugerirDestino("Funcionário"), "funcionario");
  assert.equal(sugerirDestino("  COLABORADOR "), "funcionario");
  assert.equal(sugerirDestino("Nome do colaborador"), "funcionario");
  assert.equal(sugerirDestino("Validade do treinamento"), "validade");
  assert.equal(sugerirDestino("Avaliação de eficácia"), "avaliacao");
  assert.equal(sugerirDestino("Curso"), "treinamento");
  assert.equal(sugerirDestino("Cargo"), "funcao");
  assert.equal(sugerirDestino("Observação"), "");
  assert.deepEqual(sugerirDestinos(["Colaborador", "Funcionário", "Curso"]), { Colaborador: "funcionario", Curso: "treinamento" });
});

test("lê a planilha pulando o título e tratando datas e números", () => {
  const t = lerTabela([
    ["Relatório TRC — obra"],
    ["Colaborador", "Curso", "Data", ""],
    ["Ana", "NR-35", new Date(2026, 10, 30), "x"],
    ["Bruno", "NR-18", 46000],
    ["", "", ""],
  ]);
  assert.deepEqual(t.cabecalho, ["Colaborador", "Curso", "Data"]);
  assert.equal(t.linhaCabecalho, 2);
  assert.equal(lerTabela([["A", "B"]], 5).linhaCabecalho, 5);
  assert.equal(t.linhas.length, 2);
  assert.deepEqual(t.linhas[0], { Colaborador: "Ana", Curso: "NR-35", Data: "2026-11-30" });
  assert.equal(t.linhas[1].Data, "46000");
  assert.equal(valorCelula(1.5), "1.5");
});

test("traduz pelas colunas do modelo sem diferenciar acento e avisa coluna faltando", () => {
  const t = lerTabela([["FUNCIONARIO", "Treinamento"], ["Ana", "NR-10"]]);
  assert.equal(t.linhaCabecalho, 1);
  const modelo = { destinos: { "Funcionário": "funcionario", Treinamento: "treinamento", Validade: "validade", Obs: "" } };
  assert.deepEqual(traduzir(t, modelo), [{ funcionario: "Ana", treinamento: "NR-10" }]);
  assert.deepEqual(colunasFaltando(modelo, t.cabecalho), ["Validade"]);
});

test("status: vencido, treinado e pendente", () => {
  const hoje = "2026-12-03";
  assert.equal(situacao(reg({ dtValidade: "2026-12-02" }), hoje), "vencido");
  assert.equal(situacao(reg({ dtValidade: "2026-12-03" }), hoje), "treinado");
  assert.equal(situacao(reg({ dtTreinamento: null }), hoje), "pendente");
  assert.equal(situacao(reg({ avaliacaoPendente: true }), hoje), "pendente");
});

test("os indicadores batem com a tabela filtrada pelo indicador", () => {
  const hoje = "2026-12-03";
  const lista = [
    reg({ id: 1, nmFuncionario: "Ana", nmFuncao: "Armador" }),
    reg({ id: 2, nmFuncionario: "Ana", nmTreinamento: "NR-18", dtTreinamento: null, nmFuncao: "Armador" }),
    reg({ id: 3, nmFuncionario: "Bruno", dtValidade: "2026-01-01", nmFuncao: "Pedreiro" }),
    reg({ id: 4, nmFuncionario: "Caio", dtTreinamento: null, ativo: false }),
    reg({ id: 5, nmFuncionario: "Dani", avaliacaoPendente: true, nmFuncao: "Armador" }),
  ];
  const ind = indicadores(lista, hoje);
  assert.deepEqual(ind.semTreinamento, ["Ana", "Bruno", "Dani"]);
  assert.deepEqual(ind.avaliacaoPendente, ["Dani"]);
  const tabela = filtrar(lista, { ...FILTROS_VAZIOS, indicador: "semTreinamento" }, hoje);
  assert.deepEqual([...new Set(tabela.map(r => r.nmFuncionario))], ind.semTreinamento);
  const armadores = filtrar(lista, { ...FILTROS_VAZIOS, funcao: "Armador" }, hoje);
  assert.deepEqual(indicadores(armadores, hoje).semTreinamento, ["Ana", "Dani"]);
});

test("valida o modelo", () => {
  assert.match(validarModelo("", ["A"], {}) ?? "", /nome/);
  assert.match(validarModelo("TRC", ["A", "B"], { A: "treinamento" }) ?? "", /Funcionário/);
  assert.match(validarModelo("TRC", ["A", "B"], { A: "funcionario", B: "funcionario" }) ?? "", /Duas colunas/);
  assert.equal(validarModelo("TRC", ["A", "B"], { A: "funcionario", B: "" }), null);
});
