import { test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import * as XLSX from "xlsx";

import { tabelaEmXlsx } from "./tabelaXlsx.ts";

test("a planilha sai com título, filtro no cabeçalho, larguras e formato de moeda", async () => {
  const dados = tabelaEmXlsx("Orçamento: T1", "Orçamento da Torre 1", [{ titulo: "Item" }, { titulo: "Valor", tipo: "moeda" }], [["Cimento", 35.9], ["Areia", 120]]);
  const livro = XLSX.read(new Uint8Array(dados), { type: "array" });
  assert.deepEqual(livro.SheetNames, ["Orçamento  T1"]);
  const folha = livro.Sheets[livro.SheetNames[0]];
  assert.equal(folha.A1.v, "Orçamento da Torre 1");
  assert.equal(folha.A3.v, "Item");
  assert.equal(folha.B4.v, 35.9);
  const zip = await JSZip.loadAsync(dados);
  const xml = await zip.file("xl/worksheets/sheet1.xml")!.async("string");
  assert.match(xml, /<autoFilter ref="A3:B5"/);
  assert.match(xml, /<col [^>]*width=/);
  assert.match(await zip.file("xl/styles.xml")!.async("string"), /R\$/);
});
