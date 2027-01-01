import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";

import { formatar, linhasPorPagina, tabelaEmPdf, type Coluna } from "./tabelaExportar.ts";

test("células no jeito brasileiro", () => {
  assert.equal(formatar(1234.5, "moeda").replace(/\s/g, " "), "R$ 1.234,50");
  assert.equal(formatar(1234.567, "numero"), "1.234,57");
  assert.equal(formatar(0.125, "porcentagem"), "12,5%");
  assert.equal(formatar(3.6, "inteiro"), "4");
  assert.equal(formatar(new Date(2027, 0, 1), "data"), "01/01/2027");
  assert.equal(formatar(null), "");
  assert.equal(formatar(Number.NaN, "numero"), "");
  assert.equal(formatar("texto", "moeda"), "texto");
});

test("o PDF quebra as páginas no ponto certo, com texto que a fonte não tem", async () => {
  const colunas: Coluna[] = [{ titulo: "Item", peso: 3 }, { titulo: "Valor", tipo: "moeda" }];
  const { primeira, demais } = linhasPorPagina();
  const linhas = Array.from({ length: primeira + demais + 1 }, (_, i) => [`Material ${i} 🚧`, i * 10.5]);
  const doc = await PDFDocument.load(await tabelaEmPdf("Orçamento — Torre 1", "Obra Next", colunas, linhas));
  assert.equal(doc.getPageCount(), 3);
  assert.equal(doc.getTitle(), "Orçamento — Torre 1");
  const vazio = await PDFDocument.load(await tabelaEmPdf("Nada", "", colunas, []));
  assert.equal(vazio.getPageCount(), 1);
});
