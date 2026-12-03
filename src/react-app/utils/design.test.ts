import { test } from "node:test";
import assert from "node:assert/strict";

import {
  agrupar, anguloAte, caixaDe, desagrupar, designInicialPlaca, designVazio, duplicar, encaixar, expandirGrupos, FOLHAS, hexParaRgb, lerDesign,
  MAX_ELEMENTOS, mudarOrdem, type Design, nomeArquivoDesign, novoElemento, preencherCampos, quebrarLinhas, redimensionar, rgbParaHex, svgDoDesign,
} from "./design.ts";

test("lerDesign devolve sempre um design válido", () => {
  const d = lerDesign({ folha: { largura: 99999, altura: "x" }, fundo: "vermelho", elementos: [
    { tipo: "texto", texto: "Oi", tamanho: 9999, cor: "#ABCDEF" }, { tipo: "imagem", img: 0 }, { tipo: "forma", forma: "foguete" }, "lixo",
  ] });
  assert.equal(d.folha.largura, 5000);
  assert.equal(d.folha.altura, 794);
  assert.equal(d.fundo, "#ffffff");
  assert.equal(d.elementos.length, 2);
  const [t, f] = d.elementos;
  assert.ok(t.tipo === "texto" && t.tamanho === 600 && t.cor === "#abcdef");
  assert.ok(f.tipo === "forma" && f.forma === "retangulo");
  assert.equal(lerDesign({ elementos: Array.from({ length: 400 }, () => ({ tipo: "texto" })) }).elementos.length, MAX_ELEMENTOS);
  assert.deepEqual(lerDesign(null).elementos, []);
});

test("campos variáveis: obra e data", () => {
  assert.equal(preencherCampos("OBRA: {obra}", { obra: "Residencial Sol" }), "OBRA: Residencial Sol");
  assert.equal(preencherCampos("OBRA: {OBRA}", {}), "OBRA: NOME DA OBRA");
  assert.equal(preencherCampos("{data}", { data: "03/12/2026" }), "03/12/2026");
});

test("grupos andam juntos e desagrupam", () => {
  let d = designVazio();
  const a = novoElemento("texto", d.folha), b = novoElemento("forma", d.folha, "circulo"), c = novoElemento("forma", d.folha, "seta");
  d = { ...d, elementos: [a, b, c] };
  d = agrupar(d, [a.id, b.id]);
  assert.deepEqual(expandirGrupos(d, [a.id]).sort(), [a.id, b.id].sort());
  d = desagrupar(d, [a.id, b.id]);
  assert.deepEqual(expandirGrupos(d, [a.id]), [a.id]);
});

test("camadas: frente, trás, subir e descer", () => {
  const f = FOLHAS[0];
  const [a, b, c] = [novoElemento("texto", f), novoElemento("texto", f), novoElemento("texto", f)];
  const d: Design = { ...designVazio(), elementos: [a, b, c] };
  const ids = (x: Design) => x.elementos.map(e => e.id);
  assert.deepEqual(ids(mudarOrdem(d, [a.id], "frente")), [b.id, c.id, a.id]);
  assert.deepEqual(ids(mudarOrdem(d, [c.id], "tras")), [c.id, a.id, b.id]);
  assert.deepEqual(ids(mudarOrdem(d, [a.id], "subir")), [b.id, a.id, c.id]);
  assert.deepEqual(ids(mudarOrdem(d, [b.id], "descer")), [b.id, a.id, c.id]);
});

test("duplicar cria grupo novo e respeita o limite", () => {
  let d = designVazio();
  const a = novoElemento("texto", d.folha), b = novoElemento("texto", d.folha);
  d = agrupar({ ...d, elementos: [a, b] }, [a.id, b.id]);
  const { design, novos } = duplicar(d, [a.id, b.id]);
  assert.equal(design.elementos.length, 4);
  const copias = design.elementos.filter(e => novos.includes(e.id));
  assert.equal(copias[0].grupo, copias[1].grupo);
  assert.notEqual(copias[0].grupo, a.grupo);
  assert.equal(copias[0].x, a.x + 20);
});

test("encaixar no centro da folha e em outro elemento", () => {
  const folha = FOLHAS[0];
  const r = encaixar({ x: 0, y: 0, w: 100, h: 50 }, folha.largura / 2 - 50 + 3, 10, folha, []);
  assert.equal(r.dx, folha.largura / 2 - 50);
  assert.deepEqual(r.guias, [{ tipo: "v", pos: folha.largura / 2 }]);
  const r2 = encaixar({ x: 0, y: 0, w: 100, h: 50 }, 20, 297, folha, [{ x: 500, y: 300, w: 10, h: 10 }]);
  assert.equal(r2.dy, 300);
});

test("redimensionar canto mantém proporção; giro encaixa em 45°", () => {
  const e = { x: 0, y: 0, w: 100, h: 50, rot: 0 };
  const r = redimensionar(e, "se", 100, 0);
  assert.deepEqual([r.x, r.y, r.w, r.h], [0, 0, 200, 100]);
  const l = redimensionar(e, "e", 50, 30);
  assert.deepEqual([l.w, l.h], [150, 50]);
  assert.equal(anguloAte({ x: 0, y: 0, w: 100, h: 100 }, 150, -52), 45);
});

test("caixa envolve elementos girados", () => {
  const c = caixaDe([{ ...novoElemento("texto", FOLHAS[0]), x: 0, y: 0, w: 100, h: 100, rot: 90 }]);
  assert.ok(c && Math.abs(c.w - 100) < 0.01 && Math.abs(c.h - 100) < 0.01);
});

test("cores hex e RGB", () => {
  assert.deepEqual(hexParaRgb("#ff8000"), [255, 128, 0]);
  assert.equal(hexParaRgb("laranja"), null);
  assert.equal(rgbParaHex(255, 128, 0), "#ff8000");
  assert.equal(rgbParaHex(300, -1, 15.6), "#ff0010");
});

test("quebra de linhas respeita largura e Enter", () => {
  const medir = (s: string) => s.length * 10;
  assert.deepEqual(quebrarLinhas("um dois tres quatro", 90, medir), ["um dois", "tres", "quatro"]);
  assert.deepEqual(quebrarLinhas("a\n\nb", 100, medir), ["a", "", "b"]);
});

test("SVG da placa inicial preenche a obra e escapa o texto", () => {
  const d = designInicialPlaca();
  d.elementos.push({ ...novoElemento("texto", d.folha), texto: "<b>&" });
  d.elementos.push({ id: "img1", tipo: "imagem", img: 7, x: 0, y: 0, w: 10, h: 10, rot: 0, opacidade: 0.5, cantos: 4 });
  const svg = svgDoDesign(d, { campos: { obra: "Torre Norte" }, urlImagem: id => (id === 7 ? "data:image/png;base64,AA" : null), marcarIds: true });
  assert.ok(svg.includes("OBRA: Torre Norte"));
  assert.ok(svg.includes("&lt;b&gt;&amp;"));
  assert.ok(svg.includes('href="data:image/png;base64,AA"'));
  assert.ok(svg.includes('data-id="img1"'));
  assert.ok(svg.includes('opacity="0.5"'));
});

test("nome de arquivo sem acento", () => {
  assert.equal(nomeArquivoDesign("Placa: Atenção!", "pdf"), "Placa-Atencao.pdf");
  assert.equal(nomeArquivoDesign("***", "png"), "design.png");
});
