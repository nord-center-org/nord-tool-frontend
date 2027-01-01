import { test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";

import { COLUNAS_MAXIMAS, LINHAS_MAXIMAS, cortarAba, lerApresentacao, lerPlanilha, ordenarSlides, textoDoSlide, tipoDoArquivo } from "./visualizadorOffice.ts";

test("tipo pelo nome, com frase para formato antigo ou desconhecido", () => {
  assert.equal(tipoDoArquivo("Relatório.DOCX"), "word");
  assert.equal(tipoDoArquivo("medicao.ods"), "planilha");
  assert.equal(tipoDoArquivo("apresentacao.pptx"), "apresentacao");
  assert.match((tipoDoArquivo("antigo.doc") as { erro: string }).erro, /\.docx/);
  assert.ok("erro" in (tipoDoArquivo("foto.png") as object));
});

test("texto do slide por parágrafo, com entidades e quebra de linha", () => {
  const xml = `<p:sld><a:p><a:r><a:t>Cronograma &amp; custos</a:t></a:r></a:p><a:p><a:r><a:t>Torre 1</a:t></a:r><a:br/><a:r><a:t>Torre &#50;</a:t></a:r></a:p><a:p></a:p></p:sld>`;
  assert.deepEqual(textoDoSlide(xml), ["Cronograma & custos", "Torre 1\nTorre 2"]);
});

test("slides na ordem do número, não da letra", () => {
  const s = ordenarSlides({ "ppt/slides/slide10.xml": "<a:p><a:t>dez</a:t></a:p>", "ppt/slides/slide2.xml": "<a:p><a:t>dois</a:t></a:p>", "ppt/slides/_rels/x": "" });
  assert.deepEqual(s.map(x => [x.numero, x.paragrafos[0]]), [[2, "dois"], [10, "dez"]]);
});

test("planilha grande é cortada e avisa", () => {
  const linhas = Array.from({ length: LINHAS_MAXIMAS + 5 }, (_, i) => [i, null, "x"]);
  const a = cortarAba("Plan1", linhas);
  assert.equal(a.linhas.length, LINHAS_MAXIMAS);
  assert.deepEqual(a.linhas[1], ["1", "", "x"]);
  assert.ok(a.cortada);
  assert.ok(cortarAba("larga", [Array(COLUNAS_MAXIMAS + 1).fill(1)]).cortada);
  assert.equal(cortarAba("pequena", [[1]]).cortada, false);
});

test("abre um PowerPoint montado na hora e recusa arquivo quebrado", async () => {
  const zip = new JSZip();
  zip.file("ppt/slides/slide1.xml", "<p:sld><a:p><a:r><a:t>Capa</a:t></a:r></a:p></p:sld>");
  const dados = await zip.generateAsync({ type: "arraybuffer" });
  assert.deepEqual(await lerApresentacao(dados), [{ numero: 1, paragrafos: ["Capa"] }]);
  await assert.rejects(lerApresentacao(new TextEncoder().encode("não é zip").buffer as ArrayBuffer), /quebrado ou protegido/);
});

test("abre CSV como planilha", async () => {
  const abas = await lerPlanilha(new TextEncoder().encode("a,b\n1,2\n").buffer as ArrayBuffer);
  assert.deepEqual(abas[0].linhas, [["a", "b"], ["1", "2"]]);
});
