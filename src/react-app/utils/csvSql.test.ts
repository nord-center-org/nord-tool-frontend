import assert from "node:assert/strict";
import { test } from "node:test";

import { converter, deduzirTipo, lerCsv, montarSql, nomesSql, sqlUsuario, textoSql, tipoSql } from "./csvSql.ts";
import { lerDdl, posicoes } from "./diagramaSql.ts";

test("lerCsv acha o separador e respeita aspas, CRLF e BOM", () => {
  const r = lerCsv('\uFEFFNome;Valor;Obs\r\n"Silva; Ana";1.234,56;"disse ""oi""\nem duas linhas"\r\n\r\nBruno;10;\r\n');
  assert.equal(r.separador, ";");
  assert.deepEqual(r.linhas, [["Nome", "Valor", "Obs"], ["Silva; Ana", "1.234,56", 'disse "oi"\nem duas linhas'], ["Bruno", "10", ""]]);
  assert.equal(lerCsv("a,b\n1,2").separador, ",");
  assert.equal(lerCsv("a\tb\n1\t2").separador, "\t");
});

test("deduzirTipo e converter com formatos do Brasil", () => {
  assert.equal(deduzirTipo(["1", "-20", ""]), "inteiro");
  assert.equal(deduzirTipo(["1,5", "1.234,56", "3"]), "decimal");
  assert.equal(converter("1.234,56", "decimal"), "1234.56");
  assert.equal(converter("12.5", "decimal"), "12.5");
  assert.equal(deduzirTipo(["01/02/2027", "2027-12-31"]), "data");
  assert.equal(converter("31/02/2027", "data"), undefined);
  assert.equal(converter("01/02/2027", "data"), "2027-02-01");
  assert.equal(deduzirTipo(["01/02/2027 08:30", "2027-01-01T23:59:59"]), "data_hora");
  assert.equal(converter("01/02/2027 08:30", "data_hora"), "2027-02-01 08:30:00");
  assert.equal(converter("01/02/2027 25:00", "data_hora"), undefined);
  assert.equal(deduzirTipo(["Sim", "não"]), "booleano");
  assert.equal(deduzirTipo(["1", "abc"]), "texto");
  assert.equal(deduzirTipo(["", " "]), "texto");
  assert.equal(converter("  ", "inteiro"), null);
});

test("nomes seguros, sem acento e sem repetir", () => {
  assert.deepEqual(nomesSql(["Nome do Funcionário", "nome do funcionario", "1º Valor", "", "a-b"]), ["nome_do_funcionario", "nome_do_funcionario_2", "c_1_valor", "coluna_4", "a_b"]);
});

test("textoSql escapa aspas e, no MySQL, a barra invertida", () => {
  assert.equal(textoSql("d'Ávila \\ x", "mysql"), "'d''Ávila \\\\ x'");
  assert.equal(textoSql("d'Ávila \\ x", "postgres"), "'d''Ávila \\ x'");
  assert.equal(textoSql("a\0b", "postgres"), "'ab'");
});

test("tipoSql por dialeto", () => {
  assert.equal(tipoSql("inteiro", "mysql", ["1", "3000000000"]), "BIGINT");
  assert.equal(tipoSql("decimal", "postgres", ["1.234,56", "12,5"]), "DECIMAL(6,2)");
  assert.equal(tipoSql("data_hora", "mysql", []), "DATETIME");
  assert.equal(tipoSql("data_hora", "postgres", []), "TIMESTAMP");
  assert.equal(tipoSql("texto", "mysql", ["abcdefghij"]), "VARCHAR(20)");
  assert.equal(tipoSql("texto", "mysql", ["x".repeat(2000)]), "TEXT");
});

test("montarSql cria a tabela, insere em lotes e conta o que não coube", () => {
  const cols = [{ nome: "nome", tipo: "texto" as const }, { nome: "valor", tipo: "decimal" as const }, { nome: "ativo", tipo: "booleano" as const }];
  const r = montarSql("itens obra", cols, [["O'Neil", "1,5", "sim"], ["B", "", "não"], ["C", "abc", ""]], "postgres", true, 2);
  assert.equal(r.problemas, 1);
  assert.equal(r.sql, 'CREATE TABLE "itens obra" (\n  "nome" VARCHAR(10),\n  "valor" DECIMAL(2,1),\n  "ativo" BOOLEAN\n);\n\n'
    + 'INSERT INTO "itens obra" ("nome", "valor", "ativo") VALUES\n  (\'O\'\'Neil\', 1.5, TRUE),\n  (\'B\', NULL, FALSE);\n\n'
    + 'INSERT INTO "itens obra" ("nome", "valor", "ativo") VALUES\n  (\'C\', \'abc\', NULL);\n');
  assert.ok(!montarSql("t", cols, [], "mysql", false).sql.includes("CREATE"));
});

test("sqlUsuario nunca leva senha de verdade", () => {
  const m = sqlUsuario("leitor", "obra", "leitura", "mysql", "localhost");
  assert.equal(m, "CREATE USER 'leitor'@'localhost' IDENTIFIED BY 'TROQUE_PELA_SENHA';\nGRANT SELECT ON `obra`.* TO 'leitor'@'localhost';\n");
  const p = sqlUsuario("app", "obra", "escrita", "postgres");
  assert.match(p, /CREATE ROLE "app" LOGIN PASSWORD 'TROQUE_PELA_SENHA';/);
  assert.match(p, /GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO "app";/);
});

test("lerDdl acha tabelas, chaves e ligações", () => {
  const sql = `-- obra
CREATE TABLE IF NOT EXISTS \`obra\` (id INT UNSIGNED NOT NULL AUTO_INCREMENT, nome VARCHAR(120) NOT NULL, valor DECIMAL(10,2) DEFAULT '0,00', PRIMARY KEY (id), UNIQUE KEY uk (nome));
/* fotos */ create table public.foto (
  id serial primary key,
  id_obra int not null references obra(id),
  id_autor int,
  CONSTRAINT fk_autor FOREIGN KEY (id_autor) REFERENCES "usuario" ("id")
);`;
  const r = lerDdl(sql);
  assert.deepEqual(r.tabelas.map(t => t.nome), ["obra", "foto"]);
  assert.deepEqual(r.tabelas[0].colunas, [
    { nome: "id", tipo: "INT UNSIGNED", pk: true, fk: null }, { nome: "nome", tipo: "VARCHAR(120)", pk: false, fk: null }, { nome: "valor", tipo: "DECIMAL(10,2)", pk: false, fk: null },
  ]);
  assert.deepEqual(r.tabelas[1].colunas.map(c => [c.nome, c.pk, c.fk]), [["id", true, null], ["id_obra", false, "obra"], ["id_autor", false, "usuario"]]);
  assert.deepEqual(r.ligacoes, [{ de: "foto", coluna: "id_obra", para: "obra", colunaPara: "id" }, { de: "foto", coluna: "id_autor", para: "usuario", colunaPara: "id" }]);
  assert.deepEqual(lerDdl("select 1").tabelas, []);
});

test("posicoes em grade", () => {
  const t = (n: number) => ({ nome: "t", colunas: Array.from({ length: n }, () => ({ nome: "c", tipo: "INT", pk: false, fk: null })) });
  const p = posicoes([t(2), t(4), t(1)], 2, 100, 10, 20);
  assert.deepEqual(p, [{ x: 0, y: 0, w: 100, h: 38 }, { x: 120, y: 0, w: 100, h: 58 }, { x: 0, y: 78, w: 100, h: 28 }]);
});
