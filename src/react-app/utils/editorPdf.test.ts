import assert from "node:assert/strict";
import test from "node:test";
import { degrees, PDFDocument, PDFName } from "pdf-lib";
import { caixaAssinatura, desenhoAssinatura, exportarPdfEditado, girarPaginaComAssinaturas, layoutAssinatura, lerPdfEditor, moverPaginaPdf } from "./editorPdf.ts";
import type { AssinaturaPdf, PaginaPdf } from "./editorPdf.ts";
import { aplicarTextosPdf, listarTextosPdf } from "./editarTextoPdf.ts";
import { aplicarImagensPdf, listarImagensPdf } from "./editarImagensPdf.ts";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAE/wH+x2RlKgAAAABJRU5ErkJggg==", "base64");
const assinatura: AssinaturaPdf = { x: 0.5, y: 0.5, largura: 0.25, imagem: { tipo: "png", proporcao: 1, url: "", bytes: png } };
const p = (indice: number, giro = 0): PaginaPdf => ({ indice, giro, assinaturas: [] });

test("move sem trocar o índice original; ignora extremos", () => {
  const ps = [p(0), p(1), p(2)];
  assert.deepEqual(moverPaginaPdf(ps, 1, -1).map(x => x.indice), [1, 0, 2]);
  assert.deepEqual(ps.map(x => x.indice), [0, 1, 2]);
  assert.equal(moverPaginaPdf(ps, 0, -1), ps);
});

test("restringe a assinatura aos limites da área visível", () => {
  const c = caixaAssinatura(1, 0, 0.7, 0.4, 3);
  assert.equal(c.y, 0);
  assert.ok(Math.abs(c.w + c.x - 1) < 1e-8);
  assert.ok(c.h <= 1);
});

test("mapeia a área visível rotacionada e compensa a orientação da assinatura", () => {
  const caixa = { x: 20, y: 30, width: 200, height: 400 };
  const r = desenhoAssinatura(caixa, 90, assinatura);
  assert.deepEqual(r, { x: 170, y: 180, width: 100, height: 100, rotate: degrees(90) });
  assert.deepEqual(desenhoAssinatura(caixa, 0, assinatura), { x: 95, y: 205, width: 50, height: 50, rotate: degrees(0) });
  assert.deepEqual(desenhoAssinatura(caixa, 180, assinatura), { x: 145, y: 255, width: 50, height: 50, rotate: degrees(180) });
  assert.deepEqual(desenhoAssinatura(caixa, 270, assinatura), { x: 70, y: 280, width: 100, height: 100, rotate: degrees(270) });
});

test("salva uma cópia reordenada com imagem embutida, preservando a origem", async () => {
  const origem = await PDFDocument.create();
  origem.addPage([200, 300]);
  origem.addPage([400, 500]).setRotation(degrees(90));
  origem.addPage([600, 700]);
  const base = await origem.save();
  const reaberta = await lerPdfEditor(base);
  const saida = await exportarPdfEditado(reaberta, [{ ...p(1, 90), assinaturas: [assinatura] }, p(0)]);
  const final = await PDFDocument.load(saida);
  assert.deepEqual(final.getPages().map(pg => [pg.getWidth(), pg.getRotation().angle]), [[400, 180], [200, 0]]);
  assert.ok(final.getPage(0).node.Resources()?.lookup(PDFName.of("XObject")));
  assert.equal(reaberta.getPageCount(), 3);
  assert.equal(reaberta.getPage(1).getRotation().angle, 90);
  await assert.rejects(() => exportarPdfEditado(reaberta, []), /pelo menos uma/);
  await assert.rejects(() => lerPdfEditor(new Uint8Array([1, 2, 3])));
});

test("exporta texto nativo alterado e imagem removida, sem tocar no arquivo original", async () => {
  const origem = await PDFDocument.create();
  const pagina = origem.addPage([240, 320]);
  pagina.drawText("Memorial original", { x: 20, y: 260, size: 12 });
  pagina.drawImage(await origem.embedPng(png), { x: 20, y: 170, width: 48, height: 48 });
  const bytes = await origem.save();
  const trabalho = await lerPdfEditor(bytes);
  const [t] = listarTextosPdf(trabalho, 0);
  const [i] = listarImagensPdf(trabalho, 0);
  assert.equal(t.texto, "Memorial original");
  assert.equal(i.caixa.largura, 48);
  aplicarTextosPdf(trabalho, 0, { [t.id]: "Memorial revisado" });
  await aplicarImagensPdf(trabalho, 0, { [i.id]: { remover: true } });
  const final = await lerPdfEditor(await exportarPdfEditado(trabalho, [p(0)]));
  assert.deepEqual(listarTextosPdf(final, 0).map(x => x.texto), ["Memorial revisado"]);
  assert.equal(listarImagensPdf(final, 0).length, 0);
  const intacto = await lerPdfEditor(bytes);
  assert.equal(listarTextosPdf(intacto, 0)[0].texto, "Memorial original");
  assert.equal(listarImagensPdf(intacto, 0).length, 1);
});
test("gira a página com a assinatura sem mudar sua posição na folha", () => {
  const dim = { x: 20, y: 30, width: 200, height: 400 };
  const a = { ...assinatura, x: 0.28, y: 0.71, imagem: { ...assinatura.imagem, proporcao: 2 } };
  const original = desenhoAssinatura(dim, 0, a);
  let pagina = { ...p(0), assinaturas: [a] };
  let aspecto = dim.width / dim.height;
  for (let i = 0; i < 4; i++) {
    pagina = girarPaginaComAssinaturas(pagina, aspecto);
    aspecto = 1 / aspecto;
    const novo = desenhoAssinatura(dim, pagina.giro, pagina.assinaturas[0]);
    for (const chave of ["x", "y", "width", "height"] as const) {
      assert.ok(Math.abs(original[chave] - novo[chave]) < 1e-8, chave);
    }
    assert.deepEqual(novo.rotate, original.rotate);
  }
});

test("gira a assinatura separadamente, com a imagem dentro das bordas", () => {
  const a = { ...assinatura, x: 0, y: 1, largura: 0.6, giro: 90, imagem: { ...assinatura.imagem, proporcao: 2 } };
  const c = layoutAssinatura(a, 0.5);
  const wGirada = c.h / 0.5;
  const hGirada = c.w * 0.5;
  assert.ok(Math.abs(c.x + (c.w - wGirada) / 2) < 1e-8);
  assert.ok(Math.abs(c.y + (c.h + hGirada) / 2 - 1) < 1e-8);
  const desenho = desenhoAssinatura({ x: 0, y: 0, width: 200, height: 400 }, 0, a);
  assert.deepEqual(desenho.rotate, degrees(270));
  assert.ok(Math.abs(desenho.x) < 1e-8);
  assert.ok(Math.abs(desenho.y - desenho.width) < 1e-8);
});
