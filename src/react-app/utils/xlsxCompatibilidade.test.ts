// SPEC-03 E08: o que as telas esperam da biblioteca de planilhas. Os mesmos testes passam na versão antiga
// (xlsx 0.18.5 do npm) e na nova (SheetJS do CDN oficial); dados sintéticos, sem nenhum dado real.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as XLSX from "xlsx";
import { matrizDaPrimeiraAba } from "./lerPlanilhaImportacao.ts";
import { lerTabela } from "./treinamentos.ts";

const emXlsx = (linhas: unknown[][]) => {
  const livro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(livro, XLSX.utils.aoa_to_sheet(linhas, { cellDates: true }), "Aba");
  return XLSX.write(livro, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
};
const emTexto = (texto: string) => new TextEncoder().encode(texto);

test("Treinamentos (Excel): título antes do cabeçalho, linha em branco, zeros à esquerda e datas", () => {
  const { matriz, inicio } = matrizDaPrimeiraAba(emXlsx([
    ["Relatório de treinamentos"],
    [],
    ["Nome", "Matrícula", "Data", "Validade", "Obs"],
    ["Pessoa Um", "00123", new Date(Date.UTC(2026, 2, 5)), "05/03/2027", ""],
    [],
    ["Pessoa Dois", "0456", "31/12/2026", 45658, "ok"],
  ]));
  assert.equal(inicio, 1);
  assert.equal(matriz.length, 6, "linhas em branco entram para a numeração bater com o Excel");
  assert.deepEqual(matriz[2], ["Nome", "Matrícula", "Data", "Validade", "Obs"]);
  const [nome, matricula, data, validade, obs] = matriz[3];
  assert.equal(nome, "Pessoa Um");
  assert.equal(matricula, "00123", "texto com zeros à esquerda continua texto");
  assert.ok(data instanceof Date && data.toISOString() === "2026-03-05T00:00:00.000Z", "data do Excel vira Date");
  assert.equal(validade, "05/03/2027", "data digitada como texto dd/mm/aaaa continua texto");
  assert.equal(obs, "", "célula vazia vira texto vazio");
  assert.deepEqual(matriz[5], ["Pessoa Dois", "0456", "31/12/2026", 45658, "ok"], "número de série fica número");

  const tabela = lerTabela(matriz, inicio);
  assert.equal(tabela.linhaCabecalho, 3);
  assert.deepEqual(tabela.cabecalho, ["Nome", "Matrícula", "Data", "Validade", "Obs"]);
  assert.equal(tabela.linhas.length, 3);
  assert.equal(tabela.linhas[0]["Matrícula"], "00123");
});

test("Treinamentos (CSV): limitações conhecidas, iguais nas duas versões", () => {
  // CSV não tem tipo: a biblioteca lê número e data no formato americano. Fica registrado para a troca
  // não mudar o resultado sem ninguém perceber (o Excel é o formato recomendado na tela).
  const { matriz } = matrizDaPrimeiraAba(emTexto("Nome;Codigo;Data\nPessoa Um;00123;05/03/2026\nPessoa Dois;;31/12/2026\n"));
  assert.deepEqual(matriz[0], ["Nome", "Codigo", "Data"], "ponto e vírgula separa colunas");
  assert.equal(matriz[1][1], 123, "zeros à esquerda se perdem no CSV");
  assert.equal((matriz[1][2] as Date).toISOString(), "2026-05-03T00:00:00.000Z", "05/03 vira 3 de maio no CSV");
  assert.equal(matriz[2][1], "", "célula vazia vira texto vazio");
  assert.equal(matriz[2][2], "31/12/2026", "data impossível no formato americano fica texto");
});

test("planilha inválida: ZIP corrompido dá erro e arquivo vazio vira uma aba vazia", () => {
  assert.throws(() => matrizDaPrimeiraAba(new Uint8Array([0x50, 0x4b, 3, 4, 1, 2, 3, 0, 0, 9])));
  const { matriz, inicio } = matrizDaPrimeiraAba(new Uint8Array([]));
  assert.equal(inicio, 1);
  assert.deepEqual(lerTabela(matriz, inicio).linhas, []);
});

test("Entrega: exportação por json_to_sheet volta igual ao reabrir", () => {
  const dados = [
    { Bloco: "A", Apto: "0101", Entrega: new Date(Date.UTC(2026, 11, 1)), Valor: 1234.5, Obs: "" },
    { Bloco: "B", Apto: "0202", Entrega: "", Valor: 0, Obs: "chave extra" },
  ];
  const livro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(livro, XLSX.utils.json_to_sheet(dados), "Dados_Vistoria");
  const volta = XLSX.read(XLSX.write(livro, { type: "array", bookType: "xlsx" }), { type: "array", cellDates: true });
  assert.deepEqual(volta.SheetNames, ["Dados_Vistoria"]);
  const linhas = XLSX.utils.sheet_to_json<Record<string, unknown>>(volta.Sheets.Dados_Vistoria, { defval: "" });
  assert.equal(linhas.length, 2);
  assert.equal(linhas[0].Apto, "0101", "apartamento com zero à esquerda continua texto");
  assert.equal((linhas[0].Entrega as Date).toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(linhas[0].Valor, 1234.5);
  assert.equal(linhas[1].Entrega, "");
  assert.equal(linhas[1].Obs, "chave extra");
});
