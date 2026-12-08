import assert from "node:assert/strict";
import test from "node:test";
import { concatTransformationMatrix, drawObject, PDFDict, PDFDocument, PDFName, PDFRawStream } from "pdf-lib";
import { aplicarImagensPdf, listarImagensPdf } from "./editarImagensPdf.ts";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAE/wH+x2RlKgAAAABJRU5ErkJggg==", "base64");
const novo = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==", "base64");

function objetos(pdf: PDFDocument, pagina: number) {
  return pdf.getPage(pagina).node.Resources()!.lookup(PDFName.XObject, PDFDict);
}

test("lê o XObject que aparece na página e a caixa no espaço do PDF", async () => {
  const fonte = await PDFDocument.create();
  const pg = fonte.addPage([400, 500]);
  pg.drawImage(await fonte.embedPng(png), { x: 35, y: 50, width: 110, height: 90 });
  const pdf = await PDFDocument.load(await fonte.save());
  const [o] = listarImagensPdf(pdf, 0);
  assert.ok(o);
  assert.deepEqual(o.caixa, { x: 35, y: 50, largura: 110, altura: 90 });
  assert.deepEqual([o.largura, o.altura], [1, 1]);
  assert.deepEqual(listarImagensPdf(pdf, 3), []);
});

test("troca o recurso real e não modifica outra página que compartilha seus recursos", async () => {
  const fonte = await PDFDocument.create();
  const primeira = fonte.addPage([400, 500]);
  primeira.drawImage(await fonte.embedPng(png), { x: 35, y: 50, width: 110, height: 90 });
  const segunda = fonte.addPage([400, 500]);
  const chave = objetos(fonte, 0).keys()[0];
  segunda.node.set(PDFName.Resources, primeira.node.Resources()!);
  segunda.pushOperators(concatTransformationMatrix(80, 0, 0, 70, 20, 30), drawObject(chave));
  const pdf = await PDFDocument.load(await fonte.save());
  const [o] = listarImagensPdf(pdf, 0);
  const chavePdf = PDFName.of(o.id.slice(1));
  const antigo = objetos(pdf, 0).lookup(chavePdf) as PDFRawStream;
  const imagem = { bytes: novo, tipo: "png" } as const;
  await aplicarImagensPdf(pdf, 0, { [o.id]: imagem });
  const final = await PDFDocument.load(await pdf.save());
  const primeiro = objetos(final, 0).lookup(chavePdf) as PDFRawStream;
  const segundo = objetos(final, 1).lookup(chavePdf) as PDFRawStream;
  assert.notDeepEqual(primeiro.getContents(), antigo.getContents());
  assert.deepEqual(segundo.getContents(), antigo.getContents());
  assert.deepEqual(listarImagensPdf(final, 0)[0].caixa, o.caixa);
});

test("não oferece imagem usada repetidamente na mesma página nem aceita id desconhecido", async () => {
  const fonte = await PDFDocument.create();
  const pg = fonte.addPage([400, 500]);
  pg.drawImage(await fonte.embedPng(png), { x: 35, y: 50, width: 110, height: 90 });
  pg.pushOperators(drawObject(objetos(fonte, 0).keys()[0]));
  const pdf = await PDFDocument.load(await fonte.save());
  assert.deepEqual(listarImagensPdf(pdf, 0), []);
  await assert.rejects(aplicarImagensPdf(pdf, 0, { "/outro": { bytes: png, tipo: "png" } }), /não pode ser substituída/);
});

test("remove o objeto selecionado do desenho, deixando o outro recurso e a geometria intactos", async () => {
  const fonte = await PDFDocument.create();
  const pg = fonte.addPage([400, 500]);
  const im = await fonte.embedPng(png);
  pg.drawImage(im, { x: 35, y: 50, width: 110, height: 90 });
  pg.drawImage(im, { x: 170, y: 45, width: 80, height: 60 });
  const base = await PDFDocument.load(await fonte.save());
  const [tirar, manter] = listarImagensPdf(base, 0);
  await aplicarImagensPdf(base, 0, { [tirar.id]: { remover: true } });
  const saida = await PDFDocument.create();
  for (const pagina of await saida.copyPages(base, [0])) saida.addPage(pagina);
  const final = await PDFDocument.load(await saida.save());
  assert.deepEqual(listarImagensPdf(final, 0), [manter]);
  const vazio = objetos(final, 0).lookup(PDFName.of(tirar.id.slice(1))) as PDFRawStream;
  assert.equal(vazio.dict.get(PDFName.of("Subtype")), PDFName.of("Form"));
});
