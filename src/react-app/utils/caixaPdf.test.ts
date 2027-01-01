import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";

import { contarPaginas, imagensEmPdf, juntarPdfs, lerIntervalos, nomeDaParte, separarPdf, umaPorPagina } from "./caixaPdf.ts";

const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="), c => c.charCodeAt(0));

async function pdfCom(paginas: number): Promise<Uint8Array> {
  const d = await PDFDocument.create();
  for (let i = 0; i < paginas; i++) d.addPage([100 + i, 200]);
  return d.save();
}

test("intervalos de páginas viram grupos e recusam o que não existe", () => {
  assert.deepEqual(lerIntervalos("1-3, 5, 8-", 9), [[0, 1, 2], [4], [7, 8]]);
  assert.deepEqual(lerIntervalos("2;4 - 4", 5), [[1], [3]]);
  assert.equal(lerIntervalos("0", 5), null);
  assert.equal(lerIntervalos("3-2", 5), null);
  assert.equal(lerIntervalos("6", 5), null);
  assert.equal(lerIntervalos("a", 5), null);
  assert.equal(lerIntervalos("", 5), null);
  assert.deepEqual(umaPorPagina(3), [[0], [1], [2]]);
  assert.equal(nomeDaParte("obra.pdf", [2, 3, 4]), "obra-p3-5.pdf");
  assert.equal(nomeDaParte("obra.PDF", [0]), "obra-p1.pdf");
});

test("juntar soma as páginas na ordem e separar tira só as pedidas", async () => {
  const junto = await juntarPdfs([await pdfCom(2), await pdfCom(3)]);
  assert.equal(await contarPaginas(junto), 5);
  const doc = await PDFDocument.load(junto);
  assert.deepEqual(doc.getPages().map(p => Math.round(p.getWidth())), [100, 101, 100, 101, 102]);
  const partes = await separarPdf(junto, [[0, 1], [4]]);
  assert.deepEqual(await Promise.all(partes.map(contarPaginas)), [2, 1]);
  assert.equal(Math.round((await PDFDocument.load(partes[1])).getPage(0).getWidth()), 102);
});

test("imagens viram páginas em A4 ou no tamanho da imagem, e PDF inválido avisa", async () => {
  const a4 = await PDFDocument.load(await imagensEmPdf([{ bytes: PNG, tipo: "png", w: 300, h: 200 }, { bytes: PNG, tipo: "png", w: 200, h: 300 }], "a4"));
  assert.deepEqual(a4.getPages().map(p => [p.getWidth(), p.getHeight()]), [[842, 595], [595, 842]]);
  const livre = await PDFDocument.load(await imagensEmPdf([{ bytes: PNG, tipo: "png", w: 150, h: 300 }], "imagem"));
  assert.deepEqual([livre.getPage(0).getWidth(), livre.getPage(0).getHeight()], [72, 144]);
  await assert.rejects(contarPaginas(new TextEncoder().encode("não é pdf")), /não parece um PDF/);
});
