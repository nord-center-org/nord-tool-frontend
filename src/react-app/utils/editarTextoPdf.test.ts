import assert from "node:assert/strict";
import test from "node:test";
import { decodePDFRawStream, PDFArray, PDFDocument, PDFName, PDFRawStream, StandardFonts } from "pdf-lib";
import { aplicarTextosPdf, listarTextosPdf } from "./editarTextoPdf.ts";

const N = PDFName.of;
function fluxos(doc: PDFDocument, i = 0) {
  const c = doc.getPage(i).node.Contents();
  const itens = c instanceof PDFArray ? c.asArray() : [c];
  return itens.map(item => {
    const s = doc.context.lookup(item);
    return s instanceof PDFRawStream ? new TextDecoder().decode(decodePDFRawStream(s).decode()) : "";
  }).join("\n");
}

async function documentoBasico() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const p = pdf.addPage();
  p.drawText("Texto antigo", { font, x: 50, y: 500, size: 20 });
  p.drawText("Não mudar", { font, x: 50, y: 460, size: 20 });
  return PDFDocument.load(await pdf.save());
}

test("a exportação substitui o texto no próprio fluxo, conserva os vizinhos e não muda a origem", async () => {
  const original = await documentoBasico();
  const outra = await PDFDocument.load(await original.save());
  const itens = listarTextosPdf(outra, 0);
  assert.deepEqual(itens.map(t => t.texto), ["Texto antigo", "Não mudar"]);
  aplicarTextosPdf(outra, 0, { [itens[0].id]: "Texto novo, ação €" });
  const destino = await PDFDocument.create();
  const [p] = await destino.copyPages(outra, [0]);
  destino.addPage(p);
  const exportado = await PDFDocument.load(await destino.save());
  assert.deepEqual(listarTextosPdf(exportado, 0).map(t => t.texto), ["Texto novo, ação €", "Não mudar"]);
  assert.doesNotMatch(fluxos(exportado), /546578746[Ff]20616[Ee]7469676[Ff]/);
  assert.match(fluxos(exportado), /546578746f206e6f766f2c2061e7e36f2080/i);
  assert.equal(listarTextosPdf(original, 0)[0]?.texto, "Texto antigo");
});

test("não interpreta texto falso em comentários, strings aninhadas e dicionários", async () => {
  const original = await documentoBasico();
  const p = original.getPage(0);
  const f = p.node.Resources()?.lookup(N("Font"));
  assert.ok(f && "keys" in f && typeof f.keys === "function");
  const nome = f.keys()[0].asString();
  const comandos = "% (Falso) Tj\n/Span << /ActualText (Falso Tj) >> BDC\nBT " + nome + " 18 Tf (Proteger) Tj ET\nEMC\nBT " + nome
    + " 18 Tf (Parênteses\\040\\(a\\)) Tj ET\n";
  const bytes = Uint8Array.from(comandos, c => c.charCodeAt(0));
  p.node.set(N("Contents"), original.context.register(original.context.stream(bytes)));
  assert.deepEqual(listarTextosPdf(original, 0).map(t => t.texto), ["Parênteses (a)"]);
});

test("texto em stream compartilhado é alterado só na página pedida", async () => {
  const pdf = await documentoBasico();
  const p = pdf.getPage(0);
  const outra = pdf.addPage();
  const nomes = [N("Contents"), N("Resources")];
  for (const n of nomes) outra.node.set(n, p.node.get(n)!);
  const [t] = listarTextosPdf(pdf, 0);
  aplicarTextosPdf(pdf, 0, { [t.id]: "Separado" });
  assert.equal(listarTextosPdf(pdf, 0)[0]?.texto, "Separado");
  assert.equal(listarTextosPdf(pdf, 1)[0]?.texto, "Texto antigo");
});

test("não edita IDs ou caracteres sem suporte e não toca streams que contêm imagem inline", async () => {
  const pdf = await documentoBasico();
  const [t] = listarTextosPdf(pdf, 0);
  const antes = fluxos(pdf);
  assert.throws(() => aplicarTextosPdf(pdf, 0, { "4:10": "Falso" }), /não é editável/);
  assert.throws(() => aplicarTextosPdf(pdf, 0, { [t.id]: "🙌" }), /fonte original/);
  assert.equal(fluxos(pdf), antes);
  pdf.getPage(0).node.set(N("Contents"), pdf.context.register(pdf.context.stream("BI /W 1 /H 1 ID BT (falso) Tj ET EI")));
  assert.deepEqual(listarTextosPdf(pdf, 0), []);
});

test("TJ conserva kerning e compensa diferenças de avanço dos glifos e Tc", async () => {
  const pdf = await documentoBasico();
  const p = pdf.getPage(0);
  const f = p.node.Resources()?.lookup(N("Font"));
  assert.ok(f && "keys" in f && typeof f.keys === "function");
  p.node.set(N("Contents"), pdf.context.register(pdf.context.flateStream("BT " + f.keys()[0].asString()
    + " 20 Tf 2 Tc [(A) -60 (CD)] TJ ET")));
  const lista = listarTextosPdf(pdf, 0);
  assert.deepEqual(lista.map(t => t.texto), ["A", "CD"]);
  aplicarTextosPdf(pdf, 0, { [lista[0].id]: "AB" });
  assert.match(fluxos(pdf), /\[<4142> 767\s+-60 \(CD\)\] TJ/);
  assert.deepEqual(listarTextosPdf(pdf, 0).map(t => t.texto), ["AB", "CD"]);
});

test("redimensiona Tj e TJ de um trecho, restaurando a fonte e mantendo o próximo texto na mesma posição", async () => {
  const pdf = await documentoBasico();
  const p = pdf.getPage(0);
  const f = p.node.Resources()?.lookup(N("Font"));
  assert.ok(f && "keys" in f && typeof f.keys === "function");
  const nome = f.keys()[0].asString();
  p.node.set(N("Contents"), pdf.context.register(pdf.context.flateStream("BT " + nome
    + " 20 Tf 2 Tc (A) Tj [(B)] TJ [(C) -32 (D)] TJ ET")));
  const lista = listarTextosPdf(pdf, 0);
  assert.deepEqual(lista.map(t => t.podeRedimensionar), [true, true, false, false]);
  const antes = fluxos(pdf);
  assert.throws(() => aplicarTextosPdf(pdf, 0, { [lista[2].id]: { texto: "C", escala: 2 } }), /não permite/);
  assert.equal(fluxos(pdf), antes);
  aplicarTextosPdf(pdf, 0, {
    [lista[0].id]: { texto: "A", escala: 2 },
    [lista[1].id]: { texto: "B", escala: 0.5 },
  });
  const saida = fluxos(pdf).split(nome).join( "/Fonte");
  assert.match(saida, /\/Fonte 40 Tf \[<41> 333\.5\] TJ \/Fonte 20 Tf/);
  assert.match(saida, /\/Fonte 10 Tf \[<42> -667\] TJ \/Fonte 20 Tf \[\(C\) -32 \(D\)\] TJ/);
  assert.deepEqual(listarTextosPdf(pdf, 0).map(t => t.texto), ["A", "B", "C", "D"]);
});
