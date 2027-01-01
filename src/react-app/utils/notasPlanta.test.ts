import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";

import { LEGENDA_MAX, legendaDaNota, legendaDaPlanta, montarPdfPlanta, proximoNumero, quebrarLinhas, tamanhoDaFoto, textoParaPdf, type Nota } from "./notasPlanta.ts";

/** PNG e JPEG de 1 pixel, só para montar o PDF no teste. */
const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="), c => c.charCodeAt(0));
const JPG = Uint8Array.from(atob("/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA="), c => c.charCodeAt(0));

const nota = (n: number, extra: Partial<Nota> = {}): Nota => ({ n, ponto: { x: 0, y: 0 }, texto: "", ...extra });

test("numeração, tamanho da foto e texto que a fonte do PDF aceita", () => {
  assert.equal(proximoNumero([]), 1);
  assert.equal(proximoNumero([nota(2), nota(5)]), 6);
  assert.deepEqual(tamanhoDaFoto(4000, 3000), { w: 1280, h: 960 });
  assert.deepEqual(tamanhoDaFoto(800, 600), { w: 800, h: 600 });
  assert.equal(textoParaPdf("Área 12 m² – viga “V3” 🚧"), 'Área 12 m² - viga "V3" ?');
});

test("as linhas quebram na largura e guardam as quebras do texto", () => {
  const medir = (s: string) => s.length;
  assert.deepEqual(quebrarLinhas("um dois três quatro", 9, medir), ["um dois", "três", "quatro"]);
  assert.deepEqual(quebrarLinhas("a\nb", 9, medir), ["a", "b"]);
  assert.deepEqual(quebrarLinhas("palavragrandedemais", 5, medir), ["palavragrandedemais"]);
});

test("o PDF sai com a planta e as notas, quebrando a página quando enche", async () => {
  const notas = Array.from({ length: 30 }, (_, i) => nota(i + 1, { texto: `Conferir a armadura da viga ${i + 1} antes da concretagem.`, medida: i % 3 ? undefined : "Distância: 3,25 m", foto: i === 0 ? { bytes: JPG, w: 1, h: 1 } : undefined }));
  const bytes = await montarPdfPlanta("Térreo — revisão B", { png: PNG, w: 1, h: 1 }, notas, new Date(2027, 0, 1, 10, 0));
  const doc = await PDFDocument.load(bytes);
  assert.ok(doc.getPageCount() >= 3);
  assert.equal(doc.getTitle(), "Térreo - revisão B");
  const vazio = await PDFDocument.load(await montarPdfPlanta("Planta", { png: PNG, w: 1, h: 1 }, [], new Date()));
  assert.equal(vazio.getPageCount(), 2);
});

test("legendas do diário de obra resumem as notas e cabem no limite", () => {
  const notas = [nota(2, { texto: "Fissura\nna laje" }), nota(1, { medida: "Distância: 3,2 m" })];
  assert.equal(legendaDaPlanta("Térreo", notas), "Planta Térreo: 1) Distância: 3,2 m; 2) Fissura na laje");
  assert.equal(legendaDaPlanta("Térreo", []), "Planta Térreo");
  assert.equal(legendaDaNota("Térreo", nota(3)), "Nota 3 da planta Térreo: sem texto");
  const longa = legendaDaNota("Térreo", nota(4, { texto: "x ".repeat(400) }));
  assert.ok(longa.length <= LEGENDA_MAX && longa.length > LEGENDA_MAX - 3);
  assert.ok(longa.endsWith("…"));
});
